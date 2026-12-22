import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Download, 
  Share2, 
  Sparkles, 
  Check, 
  Smartphone, 
  Image as ImageIcon,
  FileText,
  Copy,
  MessageCircle,
  CheckCheck
} from 'lucide-react';
import { Sakhi, Language, SACRED_BRANDING } from '../types';
import { translations, getLocalizedGranthaName, formatSakhiShareText } from '../data/translations';
import { 
  generateQuoteCardCanvas, 
  downloadOrShareImage, 
  triggerBlobDownload,
  CARD_THEMES, 
  GeneratedCardResult 
} from '../services/quoteCardGenerator';
import { satyanaamAudio } from '../services/audioDhun';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';
import { formatCoupletString, formatCoupletIntoTwoLines, ensureSatguruKabirSaheb } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE } from '../services/shareTemplate';
import { doesImageHaveBakedSatyanaam } from '../services/sacredWallpaperCanvasArt';

interface QuoteCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  sakhi: Sakhi;
  initialLanguage: Language;
  initialTab?: 'image' | 'text';
  customBadgeText?: string;
  onLanguageChange?: (lang: Language) => void;
  isBellEnabled?: boolean;
}

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({
  isOpen,
  onClose,
  sakhi,
  initialLanguage,
  initialTab = 'image',
  customBadgeText,
  onLanguageChange,
  isBellEnabled = true,
}) => {
  const [activeTab, setActiveTab] = useState<'image' | 'text'>(initialTab);
  const [cardLanguage, setCardLanguage] = useState<Language>(initialLanguage);

  useEffect(() => {
    setCardLanguage(initialLanguage);
  }, [initialLanguage]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const [cardDesign, setCardDesign] = useState<
    | 'royal_bhojpatra'
    | 'maghar_dham'
    | 'kabir_chaura_kashi'
    | 'lahartara_pond'
    | 'bandhavgarh_forest'
    | 'jagannath_puri_math'
    | 'damakheda_darshan'
    | string
  >('royal_bhojpatra');
  const [cardRatio, setCardRatio] = useState<'1:1' | '4:5' | '9:16'>('1:1');
  const [showBorder, setShowBorder] = useState<boolean>(true);

  useEffect(() => {
    setGeneratedCard(null);
  }, [sakhi.id, cardDesign, cardRatio, cardLanguage, showBorder]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedCard, setGeneratedCard] = useState<GeneratedCardResult | null>(null);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [copiedVerseOnly, setCopiedVerseOnly] = useState<boolean>(false);

  if (!isOpen) return null;

  const t = translations[cardLanguage] || translations.hi;
  const currentTheme = CARD_THEMES[cardDesign] || CARD_THEMES.royal_bhojpatra;

  const themesList = [
    {
      id: 'royal_bhojpatra',
      label: cardLanguage === 'pb' ? 'ਸ਼ਾਹੀ ਭੋਜਪੱਤਰ ਕਰੀਮ' : cardLanguage === 'en' ? 'Royal Bhojpatra Cream' : 'शाही भोजपत्र क्रीम',
      bg: '#FAF3E0',
      text: '#2E1C0C',
    },
    {
      id: 'maghar_dham',
      label: cardLanguage === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ' : cardLanguage === 'en' ? 'Satguru Kabir Saheb — Sacred Meditation Swaroop' : 'सतगुरु कबीर साहेब — पावन ध्यान स्वरूप',
      bg: '#180E08',
      text: '#FEF3C7',
    },
    {
      id: 'kabir_chaura_kashi',
      label: cardLanguage === 'pb' ? 'ਕਬੀਰ ਚੌਰਾ ਧਾਮ, ਕਾਸ਼ੀ' : cardLanguage === 'en' ? 'Kabir Chaura Math, Kashi' : 'कबीर चौरा धाम, काशी',
      bg: '#1C1008',
      text: '#FEF08A',
    },
    {
      id: 'lahartara_pond',
      label: cardLanguage === 'pb' ? 'ਲਹਿਰਤਾਰਾ ਪਾਵਨ ਸਰੋਵਰ' : cardLanguage === 'en' ? 'Lahartara Lotus Pond' : 'लहरतारा पावन सरोवर',
      bg: '#061824',
      text: '#E0F2FE',
    },
    {
      id: 'bandhavgarh_forest',
      label: cardLanguage === 'pb' ? 'ਬਾਂਧਵਗੜ੍ਹ ਪਾਵਨ ਅਸਥਾਨ' : cardLanguage === 'en' ? 'Bandhavgarh Sacred Forest' : 'बांधवगढ़ पावन स्थल',
      bg: '#071A12',
      text: '#DCFCE7',
    },
    {
      id: 'jagannath_puri_math',
      label: cardLanguage === 'pb' ? 'ਜਗਨਨਾਥ ਪੁਰੀ ਕਬੀਰ ਮਠ' : cardLanguage === 'en' ? 'Jagannath Puri Kabir Math' : 'जगन्नाथ पुरी कबीर मठ',
      bg: '#0B192C',
      text: '#FEF9C3',
    },
    {
      id: 'damakheda_darshan',
      label: cardLanguage === 'pb' ? 'ਦਾਮਾਖੇੜਾ ਦਰਸ਼ਨ ਅਸਥਾਨ' : cardLanguage === 'en' ? 'Damakheda Paavan Darshan' : 'दामाखेड़ा दर्शन स्थल',
      bg: '#220804',
      text: '#FFEDD5',
    },
    {
      id: 'neeru_teela_entrance',
      label: cardLanguage === 'pb' ? 'ਕਬੀਰ ਕਾ ਘਰ — ਨੀਰੂ ਟੀਲਾ' : cardLanguage === 'en' ? "Kabir's Abode — Neeru Teela" : 'कबीर का घर — नीरू टीला',
      bg: '#1A0D08',
      text: '#FFFDF7',
    },
    {
      id: 'kabirchaura_charan_paduka',
      label: cardLanguage === 'pb' ? 'ਆਦਿ ਮੂਲਗੱਦੀ — ਚਰਨ ਪਾਦੁਕਾ' : cardLanguage === 'en' ? 'Adi Mool Gadi — Charan Paduka' : 'आदि मूलगादी — चरण पादुका',
      bg: '#1C1205',
      text: '#FFFDF7',
    },
    {
      id: 'maghar_sunset_samadhi',
      label: cardLanguage === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ' : cardLanguage === 'en' ? 'Satguru Kabir Saheb — Sacred Meditation Swaroop' : 'सतगुरु कबीर साहेब — पावन ध्यान स्वरूप',
      bg: '#240A02',
      text: '#FFFDF7',
    },
    {
      id: 'kabirchaura_campus_shikhara',
      label: cardLanguage === 'pb' ? 'ਕਬੀਰ ਚੌਰਾ ਮਠ — ਮੂਲਗੱਦੀ' : cardLanguage === 'en' ? 'Kabir Chaura Math Campus' : 'कबीर चौरा मठ — मूलगादी',
      bg: '#03141F',
      text: '#FFFDF7',
    },
    {
      id: 'kabir_mandir_satsang_garbhagriha',
      label: cardLanguage === 'pb' ? 'ਸ੍ਰੀ ਕਬੀਰ ਮੰਦਿਰ — ਗਰਭਗ੍ਰਹਿ' : cardLanguage === 'en' ? 'Sri Kabir Mandir Sanctum' : 'श्री कबीर मंदिर — गर्भगृह',
      bg: '#1C1508',
      text: '#FFFDF7',
    },
    {
      id: 'kabir_samadhi_shrine_floral',
      label: cardLanguage === 'pb' ? 'ਪਾਵਨ ਸਮਾਧੀ ਅਸਥਾਨ' : cardLanguage === 'en' ? 'Holy Samadhi Shrine' : 'पावन समाधि स्थल',
      bg: '#1F1008',
      text: '#FFFDF7',
    },
    {
      id: 'kabir_inner_sanctum_door',
      label: cardLanguage === 'pb' ? 'ਮੂਲ ਸਮਾਧੀ — ਅੰਦਰੂਨੀ ਕਕਸ਼' : cardLanguage === 'en' ? 'Inner Sanctum Samadhi' : 'मूल समाधि — अंतःकक्ष',
      bg: '#021B12',
      text: '#FFFDF7',
    },
    {
      id: 'tapovan_golden_sunrise_banyan',
      label: cardLanguage === 'pb' ? 'ਤਪੋਵਨ ਪ੍ਰਭਾਤ — ਮਹਾਬਰਗਦ' : cardLanguage === 'en' ? 'Tapovan Dawn — Great Banyan' : 'तपोवन प्रभात — महावट',
      bg: '#241103',
      text: '#FFFDF7',
    },
    {
      id: 'divine_banyan_portal_light',
      label: cardLanguage === 'pb' ? 'ਦਿਵਯ ਬਰਗਦ — ਪ੍ਰਕਾਸ਼ ਦੁਆਰ' : cardLanguage === 'en' ? 'Sacred Banyan Portal' : 'दिव्य वट वृक्ष — प्रकाश द्वार',
      bg: '#051A0E',
      text: '#FFFDF7',
    },
    {
      id: 'sacred_hillside_nature_grove',
      label: cardLanguage === 'pb' ? 'ਪਵਿੱਤਰ ਪਹਾੜੀ ਤੇ ਉਪਵਨ' : cardLanguage === 'en' ? 'Sacred Hillside Meadow' : 'पवित्र गिरिकंदरा व उपवन',
      bg: '#041724',
      text: '#FFFDF7',
    },
    {
      id: 'satyanaam_celestial_palace',
      label: cardLanguage === 'pb' ? 'ਸਤਯਨਾਮ — ਸੁਨਹਿਰੀ ਸਤਯਲੋਕ ਮਹਿਲ' : cardLanguage === 'en' ? 'Satyanaam — Golden Celestial Palace' : 'सत्यनाम — स्वर्णिम सत्यलोक महल',
      bg: '#2B1A06',
      text: '#FFFBEB',
    },
    {
      id: 'satyanaam_rainbow_temples',
      label: cardLanguage === 'pb' ? 'ਸਤਯਨਾਮ — ਸਤਰੰਗੀ ਸ਼ਵੇਤ ਧਾਮ' : cardLanguage === 'en' ? 'Satyanaam — Rainbow White Dham' : 'सत्यनाम — इंद्रधनुषी श्वेत धाम',
      bg: '#0C1E2E',
      text: '#F0F9FF',
    },
    {
      id: 'satyanaam_cosmic_mandir',
      label: cardLanguage === 'pb' ? 'ਸਤਯਨਾਮ — ਦਿਵਯ ਪ੍ਰਕਾਸ਼ ਮੰਦਿਰ' : cardLanguage === 'en' ? 'Satyanaam — Divine Light Temple' : 'सत्यनाम — दिव्य प्रकाश मंदिर',
      bg: '#2D1804',
      text: '#FFFBEB',
    },
    {
      id: 'rose_arch_garden',
      label: cardLanguage === 'pb' ? 'ਗੁਲਾਬ ਪੁਸ਼ਪ ਮਹਿਰਾਬ ਬਾਗ਼' : cardLanguage === 'en' ? 'Rose Arch Garden' : 'गुलाब पुष्प मेहराब उद्यान',
      bg: '#2A0812',
      text: '#FFF1F2',
    },
    {
      id: 'golden_kamal_sarovar_dawn',
      label: cardLanguage === 'pb' ? 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ ਕਮਲ ਸਰੋਵਰ' : cardLanguage === 'en' ? 'Golden Dawn Lotus Pond' : 'स्वर्ण प्रभात कमल सरोवर',
      bg: '#062216',
      text: '#FEF9C3',
    },
    {
      id: 'reflection_lotus_lake',
      label: cardLanguage === 'pb' ? 'ਪਾਵਨ ਪ੍ਰਤੀਬਿੰਬ ਸ਼ਵੇਤ ਕਮਲ ਝੀਲ' : cardLanguage === 'en' ? 'Sacred Reflection Lotus Lake' : 'पावन प्रतिबिंब श्वेत कमल झील',
      bg: '#052E16',
      text: '#ECFDF5',
    },
    {
      id: 'radiant_white_lotus_bloom',
      label: cardLanguage === 'pb' ? 'ਖਿੜਿਆ ਸ਼ਵੇਤ ਕਮਲ ਦਰਸ਼ਨ' : cardLanguage === 'en' ? 'Radiant White Lotus Bloom' : 'प्रफुल्लित श्वेत कमल दर्शन',
      bg: '#022C22',
      text: '#ECFDF5',
    },
    {
      id: 'misty_emerald_waterfall_lake',
      label: cardLanguage === 'pb' ? 'ਨੀਲ-ਹਰਿਤ ਵਾਦੀ ਝਰਨਾ ਤੇ ਸਰੋਵਰ' : cardLanguage === 'en' ? 'Emerald Valley Waterfall & Lake' : 'नील-हरित वादी झरना व सरोवर',
      bg: '#042F2E',
      text: '#F0FDFA',
    },
    {
      id: 'sacred_framed_white_lotus',
      label: cardLanguage === 'pb' ? 'ਸੁਨਹਿਰੀ ਫ਼ਰੇਮ — ਦਿਵਯ ਸ਼ਵੇਤ ਕਮਲ' : cardLanguage === 'en' ? 'Golden Frame — White Lotus' : 'स्वर्ण फ्रेम — दिव्य श्वेत कमल',
      bg: '#FEFCE8',
      text: '#FFFDF7',
    },
  ] as const;

  const shareTextContent = formatSakhiShareText(
    sakhi.text[cardLanguage] || sakhi.text.hi,
    sakhi.bhavarth[cardLanguage] || sakhi.bhavarth.hi,
    sakhi.contemplation[cardLanguage] || sakhi.contemplation.hi,
    cardLanguage,
    sakhi.number
  );

  const handleGenerateAndSave = async (preferShare: boolean = false) => {
    setIsGenerating(true);
    setDownloadSuccessToast(null);

    try {
      const result = await generateQuoteCardCanvas({
        sakhi,
        language: cardLanguage,
        ratio: cardRatio,
        design: cardDesign,
        showBorder,
      });

      setGeneratedCard(result);

      if (isBellEnabled) {
        try {
          satyanaamAudio.ringSacredBell();
        } catch {}
      }

      if (preferShare) {
        const status = await downloadOrShareImage(
          result,
          `Saheb World - Sakhi #${sakhi.number}`,
          shareTextContent
        );
        if (status === 'shared') {
          setDownloadSuccessToast(
            cardLanguage === 'hi' ? 'साखी कार्ड साझा / सहेजा गया!' : cardLanguage === 'pb' ? 'ਸਾਖੀ ਕਾਰਡ ਸਾਂਝਾ / ਸੰਭਾਲਿਆ ਗਿਆ!' : 'Card Shared / Saved!'
          );
        } else {
          setDownloadSuccessToast(
            cardLanguage === 'hi' ? 'डाउनलोड शुरू हो गया है!' : cardLanguage === 'pb' ? 'ਡਾਊਨਲੋਡ ਸ਼ੁਰੂ ਹੋ ਗਿਆ!' : 'Download Started!'
          );
        }
      } else {
        // Direct download using clean blob URL
        triggerBlobDownload(result.objectUrl, result.fileName);
        setDownloadSuccessToast(
          cardLanguage === 'hi' ? 'चित्र डाउनलोड हो गया है!' : cardLanguage === 'pb' ? 'ਤਸਵੀਰ ਡਾਊਨਲੋਡ ਹੋ ਗਈ ਹੈ!' : 'Image downloaded!'
        );
      }
    } catch (err: any) {
      console.error('Failed to generate quote card:', err);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setDownloadSuccessToast(null), 5000);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareTextContent);
      setCopiedSuccess(true);
      setDownloadSuccessToast(
        cardLanguage === 'hi' ? 'संपूर्ण साखी पाठ कॉपी हो गया!' : cardLanguage === 'pb' ? 'ਪੂਰਾ ਸਾਖੀ ਪਾਠ ਕਾਪੀ ਹੋ ਗਿਆ!' : 'Full Sakhi text copied!'
      );
      setTimeout(() => {
        setCopiedSuccess(false);
        setDownloadSuccessToast(null);
      }, 3000);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  const handleCopyVerseOnly = async () => {
    try {
      const verse = sakhi.text[cardLanguage] || sakhi.text.hi;
      await navigator.clipboard.writeText(verse);
      setCopiedVerseOnly(true);
      setDownloadSuccessToast(
        cardLanguage === 'hi' ? 'केवल मूल साखी कॉपी हो गई!' : cardLanguage === 'pb' ? 'ਕੇਵਲ ਮੂਲ ਸਾਖੀ ਕਾਪੀ ਹੋ ਗਈ!' : 'Verse only copied!'
      );
      setTimeout(() => {
        setCopiedVerseOnly(false);
        setDownloadSuccessToast(null);
      }, 3000);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  const handleShareNativeText = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Saheb World - Sakhi #${sakhi.number}`,
          text: shareTextContent,
        });
        setDownloadSuccessToast(
          cardLanguage === 'hi' ? 'साखी संदेश साझा किया गया!' : cardLanguage === 'pb' ? 'ਸਾਖੀ ਸੰਦੇਸ਼ ਸਾਂਝਾ ਕੀਤਾ ਗਿਆ!' : 'Sakhi shared!'
        );
        setTimeout(() => setDownloadSuccessToast(null), 3000);
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
      }
    }
    // Fallback to clipboard
    handleCopyText();
  };

  const handleShareWhatsApp = async () => {
    await handleShareNativeText();
  };

  const modalContent = (
    <div
      id="quote-card-modal-backdrop"
      className="saheb-modal-backdrop print:hidden"
      onClick={onClose}
    >
      <div
        id="quote-card-modal-container"
        className="saheb-modal-dialog bg-white dark:bg-[#1C1712] border border-amber-500/30 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/10 dark:border-white/10 bg-amber-50/70 dark:bg-amber-950/40 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 shrink-0">
              {activeTab === 'image' ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-serif font-bold text-amber-950 dark:text-amber-100 truncate">
                {activeTab === 'image' 
                  ? (t.designerTitle || 'साखी सन्देश कार्ड डिज़ाइनर')
                  : (cardLanguage === 'hi' ? 'साखी टेक्स्ट शेयर व कॉपी' : cardLanguage === 'pb' ? 'ਸਾਖੀ ਟੈਕਸਟ ਸ਼ੇਅਰ ਤੇ ਕਾਪੀ' : 'Share Sakhi as Text')}
              </h3>
              <p className="text-[10px] text-amber-800/70 dark:text-amber-300/70 truncate">
                {cardLanguage === 'hi' ? 'चित्र कार्ड व टेक्स्ट सन्देश दोनों उपलब्ध हैं' : 'Both Image Card & Text Formats Available'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Image Card vs Share as Text */}
        <div className="flex border-b border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/20 p-1.5 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('image')}
            className={`flex-1 py-1.5 px-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'image'
                ? 'bg-[#8B2500] text-white shadow-md'
                : 'bg-transparent text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span className="truncate">{cardLanguage === 'hi' ? '🖼️ चित्र कार्ड (Image Card)' : cardLanguage === 'pb' ? '🖼️ ਫੋਟੋ ਕਾਰਡ (Image Card)' : '🖼️ Image Card'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex-1 py-1.5 px-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'text'
                ? 'bg-[#8B2500] text-white shadow-md'
                : 'bg-transparent text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="truncate">{cardLanguage === 'hi' ? '📝 टेक्स्ट शेयर' : cardLanguage === 'pb' ? '📝 ਪਾਠ ਸਾਂਝਾ ਕਰੋ' : '📝 Share as Text'}</span>
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="saheb-modal-body space-y-3 text-xs custom-scrollbar">
          {/* Language Selector (Always visible on top) */}
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-amber-500/5 border border-amber-500/15">
            <span className="font-bold text-[11px] text-amber-950 dark:text-amber-200 shrink-0">
              {t.downloadLangLabel || 'भाषा:'}
            </span>
            <div className="flex gap-1 flex-1 max-w-xs">
              {([
                { code: 'hi', label: 'हिन्दी' },
                { code: 'pb', label: 'ਪੰਜਾਬੀ' },
                { code: 'en', label: 'English' },
              ] as const).map((lObj) => (
                <button
                  key={lObj.code}
                  type="button"
                  onClick={() => {
                    setCardLanguage(lObj.code);
                    onLanguageChange?.(lObj.code);
                    setGeneratedCard(null);
                  }}
                  className={`flex-1 py-1 px-1 rounded-lg border text-center font-bold text-[10px] transition cursor-pointer ${
                    cardLanguage === lObj.code
                      ? 'bg-[#8B2500] text-white border-amber-600 shadow-sm'
                      : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-neutral-700 dark:text-neutral-300 hover:bg-black/10'
                  }`}
                >
                  {lObj.label}
                </button>
              ))}
            </div>
          </div>

          {/* Success Toast */}
          {downloadSuccessToast && (
            <div className="p-2 rounded-xl bg-emerald-600 text-white font-bold text-center text-xs shadow-md animate-fadeIn flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4 shrink-0" />
              <span>{downloadSuccessToast}</span>
            </div>
          )}

          {/* TAB 1: IMAGE CARD DESIGNER */}
          {activeTab === 'image' && (
            <div className="space-y-3">
              {/* Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* 1. Theme Style Selector */}
                <div className="space-y-1">
                  <label className="block font-bold text-[11px] text-amber-950 dark:text-amber-200">
                    {t.themeStyleLabel || 'थीम शैली:'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {themesList.map((th) => {
                      const thObj = CARD_THEMES[th.id];
                      const hasImage = Boolean(thObj?.imageSrc);
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => {
                            setCardDesign(th.id as any);
                            setGeneratedCard(null);
                          }}
                          style={{
                            backgroundColor: th.bg,
                            backgroundImage: hasImage
                              ? `linear-gradient(rgba(10, 8, 5, 0.45), rgba(10, 8, 5, 0.65)), url(${thObj?.imageSrc})`
                              : undefined,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            color: hasImage ? '#FFFDF0' : th.text,
                          }}
                          className={`p-1.5 rounded-xl border text-center transition cursor-pointer text-[10px] font-bold shadow-xs relative overflow-hidden ${
                            cardDesign === th.id
                              ? 'border-amber-500 ring-2 ring-amber-500/70 scale-[1.02]'
                              : 'border-black/15 dark:border-white/15 hover:opacity-95'
                          }`}
                        >
                          <span className={hasImage ? 'drop-shadow-md' : ''}>{th.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Aspect Ratio Selector */}
                <div className="space-y-1">
                  <label className="block font-bold text-[11px] text-amber-950 dark:text-amber-200">
                    {t.aspectRatioLabel || 'आकार (Ratio):'}
                  </label>
                  <div className="flex gap-1.5">
                    {[
                      { id: '1:1', label: '1:1', sub: cardLanguage === 'pb' ? 'ਪੋਸਟ / ਡੀਪੀ' : cardLanguage === 'en' ? 'Post / DP' : 'पोस्ट / DP' },
                      { id: '4:5', label: '4:5', sub: cardLanguage === 'pb' ? 'ਪੋਰਟਰੇਟ' : cardLanguage === 'en' ? 'Portrait' : 'पोर्ट्रेट' },
                      { id: '9:16', label: '9:16', sub: cardLanguage === 'pb' ? 'ਸਟੇਟਸ / ਸਟੋਰੀ' : cardLanguage === 'en' ? 'Status / Story' : 'स्टेटस / स्टोरी' },
                    ].map((rObj) => (
                      <button
                        key={rObj.id}
                        type="button"
                        onClick={() => {
                          setCardRatio(rObj.id as any);
                          setGeneratedCard(null);
                        }}
                        className={`flex-1 py-1 px-1.5 rounded-xl border text-center transition cursor-pointer ${
                          cardRatio === rObj.id
                            ? 'bg-[#8B2500] text-white border-amber-600 shadow-sm'
                            : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        <span className="font-bold block text-[11px]">{rObj.label}</span>
                        <span className="text-[9px] block opacity-85">{rObj.sub}</span>
                      </button>
                    ))}
                  </div>
                  {/* One-Tap Border On / Off Toggle */}
                  <button
                    type="button"
                    aria-pressed={showBorder}
                    onClick={() => {
                      setShowBorder((prev) => !prev);
                      setGeneratedCard(null);
                    }}
                    className={`w-full mt-2 py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-between transition cursor-pointer ${
                      showBorder
                        ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                        : 'bg-black/5 dark:bg-white/5 border-black/15 dark:border-white/15 text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    <span>
                      {cardLanguage === 'pb'
                        ? `ਬਾਰਡਰ: ${showBorder ? 'ਚਾਲੂ' : 'ਬੰਦ'}`
                        : cardLanguage === 'en'
                        ? `Border: ${showBorder ? 'On' : 'Off'}`
                        : `बॉर्डर: ${showBorder ? 'चालू' : 'बंद'}`}
                    </span>
                    <span className="text-[10px] opacity-90">{showBorder ? '●' : '○'}</span>
                  </button>
                </div>
              </div>

              {/* Rendered Preview Card / Generated Image (strictly constrained to max-h-[48vh]) */}
              {generatedCard ? (
                <div className="space-y-2">
                  <div className="rounded-2xl border border-amber-500/30 overflow-hidden shadow-lg bg-black/5 dark:bg-black/40 p-2 text-center flex items-center justify-center">
                    <img
                      src={generatedCard.objectUrl}
                      alt={`Saheb World Sakhi ${sakhi.number}`}
                      className="max-h-[48vh] w-auto max-w-full mx-auto rounded-xl object-contain shadow-md"
                    />
                  </div>

                  {/* Mobile phone tip */}
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-[11px] flex items-start gap-2">
                    <Smartphone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      {cardLanguage === 'hi'
                        ? 'मोबाइल टिप: यदि फ़ोन में डाउनलोड न हो, तो ऊपर दिए गए चित्र को २ सेकंड दबाकर रखें (Long Press) और "Save Image" (फ़ोटो सहेजें) पर टैप करें।'
                        : cardLanguage === 'pb'
                        ? 'ਮੋਬਾਈਲ ਸੁਝਾਅ: ਜੇਕਰ ਫੋਨ ਵਿੱਚ ਡਾਊਨਲੋਡ ਨਾ ਹੋਵੇ, ਤਾਂ ਉੱਪਰ ਤਸਵੀਰ ਨੂੰ ਦਬਾ ਕੇ ਰੱਖੋ (Long Press) ਅਤੇ "Save Image" ਚੁਣੋ।'
                        : 'Mobile tip: If auto-download is restricted on your phone, simply long-press the preview above and choose "Save Image".'}
                    </p>
                  </div>
                </div>
              ) : (
                /* Live CSS Card Preview (constrained to max-h-[48vh]) */
                (() => {
                  const isSwaroopSplit = Boolean(currentTheme.hasSacredSwaroop && currentTheme.imageSrc);
                  const hideDupSatyanaam = isSwaroopSplit && doesImageHaveBakedSatyanaam(currentTheme.imageSrc);
                  return (
                    <div
                      className={`p-3.5 sm:p-4 pb-5 rounded-2xl text-center relative overflow-y-auto max-h-[48vh] transition-all duration-300 shadow-md flex ${
                        isSwaroopSplit ? 'flex-row items-center gap-3' : 'flex-col justify-start gap-2.5'
                      }`}
                      style={{
                        backgroundColor: isSwaroopSplit ? '#160A06' : currentTheme.bg,
                        backgroundImage:
                          !isSwaroopSplit && currentTheme.imageSrc
                            ? `linear-gradient(rgba(12, 8, 5, 0.62), rgba(12, 8, 5, 0.72)), url(${currentTheme.imageSrc})`
                            : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        color: currentTheme.imageSrc ? '#FFFFFF' : currentTheme.text,
                      }}
                    >
                      {/* Ornate double-line golden corner frame overlay (toggleable) */}
                      {showBorder && (
                        <svg
                          viewBox="0 0 100 100"
                          className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <rect x="2.4" y="2.4" width="95.2" height="95.2" fill="none" stroke={currentTheme.accent || '#FACC15'} strokeWidth="0.9" />
                          <rect x="4.4" y="4.4" width="91.2" height="91.2" fill="none" stroke={currentTheme.accent || '#FDE68A'} strokeWidth="0.35" opacity="0.78" />
                          <path d="M 4.4 11 Q 5 5 11 4.4 M 89 4.4 Q 95 5 95.6 11 M 95.6 89 Q 95 95 89 95.6 M 11 95.6 Q 5 95 4.4 89" fill="none" stroke={currentTheme.accent || '#FDE047'} strokeWidth="0.5" />
                        </svg>
                      )}

                      {isSwaroopSplit && currentTheme.imageSrc && (
                        <div className="relative w-[38%] max-w-[140px] shrink-0 flex items-center justify-center">
                          <div
                            className="absolute inset-0 pointer-events-none rounded-full opacity-55 blur-xl"
                            style={{
                              background:
                                'radial-gradient(circle, rgba(251,191,36,0.34) 0%, rgba(217,119,6,0.12) 48%, transparent 72%)',
                            }}
                          />
                          <img
                            src={currentTheme.imageSrc}
                            alt={currentTheme.label}
                            className="relative z-10 w-full h-auto max-h-[34vh] object-contain"
                            style={{
                              WebkitMaskImage:
                                'radial-gradient(ellipse 84% 86% at 50% 48%, #000 58%, rgba(0,0,0,0.85) 74%, transparent 98%)',
                              maskImage:
                                'radial-gradient(ellipse 84% 86% at 50% 48%, #000 58%, rgba(0,0,0,0.85) 74%, transparent 98%)',
                            }}
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}

                      <div className="relative z-10 flex-1 flex flex-col justify-start gap-2.5 min-w-0">
                        {/* Header preview */}
                        <div className="space-y-0.5 flex flex-col items-center">
                          {!hideDupSatyanaam && (
                            <SatyanaamBanner language={cardLanguage} size="sm" color={currentTheme.secondary} />
                          )}
                          <span
                            style={{ color: currentTheme.accent }}
                            className="text-[11px] font-bold font-serif block opacity-90"
                          >
                            {translations[cardLanguage].bandichhorLabel}
                          </span>
                          <div
                            style={{ backgroundColor: currentTheme.accent }}
                            className="w-20 h-[1.5px] mx-auto opacity-50 my-1"
                          />
                        </div>

                        {/* Couplet Body Preview */}
                        <div className="space-y-1 py-0.5">
                          <span
                            style={{ color: currentTheme.accent }}
                            className="text-[10px] font-mono font-bold tracking-wider uppercase block"
                          >
                            {customBadgeText
                              ? customBadgeText
                              : cardLanguage === 'pb'
                              ? `ਸਾਖੀ #${sakhi.number} • ${getLocalizedGranthaName(sakhi.grantha, 'pb')}`
                              : cardLanguage === 'en'
                              ? `Sakhi #${sakhi.number} • ${getLocalizedGranthaName(sakhi.grantha, 'en')}`
                              : `साखी #${sakhi.number} • ${getLocalizedGranthaName(sakhi.grantha, 'hi')}`}
                          </span>
                          {(() => {
                            const [l1, l2] = formatCoupletIntoTwoLines(sakhi.text[cardLanguage] || sakhi.text.hi, cardLanguage);
                            return (
                              <>
                                <p style={{ color: currentTheme.secondary }} className="font-serif font-black leading-relaxed text-xs sm:text-sm">
                                  {l1}
                                </p>
                                {l2 && (
                                  <p style={{ color: currentTheme.secondary }} className="font-serif font-black leading-relaxed text-xs sm:text-sm">
                                    {l2}
                                  </p>
                                )}
                                <p style={{ color: currentTheme.accent }} className="font-serif font-bold text-[11px] pt-0.5">
                                  {SACRED_SHARE_TEMPLATE.attribution[cardLanguage]}
                                </p>
                              </>
                            );
                          })()}
                        </div>

                        {/* Bhavarth Box Preview */}
                        <div
                          style={{
                            borderColor: currentTheme.accent,
                            backgroundColor: cardDesign === 'oled' ? '#1F1F1F' : 'rgba(184, 120, 40, 0.08)',
                          }}
                          className="p-2 rounded-xl border text-left text-[11px] leading-relaxed"
                        >
                          <span
                            style={{ color: currentTheme.accent }}
                            className="font-bold block text-[10px] uppercase tracking-wider mb-0.5"
                          >
                            {translations[cardLanguage].bhavarthLabel}
                          </span>
                          <p className="line-clamp-3 font-serif opacity-90">
                            {ensureSatguruKabirSaheb(sakhi.bhavarth[cardLanguage] || sakhi.bhavarth.hi)}
                          </p>
                        </div>

                        {/* Clean Unified Footer Preview */}
                        <div
                          style={{ borderColor: currentTheme.accent }}
                          className="pt-1.5 border-t border-dashed opacity-85 text-center text-[10px] font-serif space-y-0.5"
                        >
                          <p style={{ color: currentTheme.accent }} className="font-sans font-bold">
                            {SACRED_SHARE_TEMPLATE.footer[cardLanguage].split('\n')[0]}
                          </p>
                          <div className="flex justify-center pt-0.5">
                            <SahebBandagiFooter language={cardLanguage} size="sm" color={currentTheme.secondary} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* TAB 2: SHARE AS TEXT (पाठ / टेक्स्ट सन्देश) */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              {/* Formatted Text Box Preview */}
              <div className="p-3.5 rounded-2xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/20 space-y-2.5 font-serif">
                <div className="flex items-center justify-between pb-2 border-b border-amber-500/20 text-[11px] text-amber-900/80 dark:text-amber-200/80 font-bold">
                  <span>{SACRED_SHARE_TEMPLATE.header[cardLanguage] || SACRED_BRANDING.header[cardLanguage]}</span>
                  <span>
                    {customBadgeText ||
                      (cardLanguage === 'pb'
                        ? `ਸਾਖੀ #${sakhi.number}`
                        : cardLanguage === 'en'
                        ? `Sakhi #${sakhi.number}`
                        : `साखी #${sakhi.number}`)}
                  </span>
                </div>

                {/* Verse */}
                <div className="space-y-1">
                  {(() => {
                    const [l1, l2] = formatCoupletIntoTwoLines(sakhi.text[cardLanguage] || sakhi.text.hi, cardLanguage);
                    return (
                      <>
                        <p className="text-sm font-bold text-amber-950 dark:text-amber-100 leading-relaxed">
                          {l1}
                        </p>
                        {l2 && (
                          <p className="text-sm font-bold text-amber-950 dark:text-amber-100 leading-relaxed">
                            {l2}
                          </p>
                        )}
                        <p className="text-xs font-bold text-amber-800 dark:text-amber-300 pt-0.5">
                          {SACRED_SHARE_TEMPLATE.attribution[cardLanguage]}
                        </p>
                      </>
                    );
                  })()}
                </div>

                {/* Bhavarth */}
                <div className="pt-2 border-t border-amber-500/10 space-y-1">
                  <span className="text-[10px] font-bold tracking-wider text-amber-700 dark:text-amber-400 uppercase block">
                    ।। {translations[cardLanguage].bhavarthLabel} ।।
                  </span>
                  <p className="text-xs text-neutral-800 dark:text-neutral-200 leading-relaxed">
                    {sakhi.bhavarth[cardLanguage] || sakhi.bhavarth.hi}
                  </p>
                </div>

                {/* Contemplation */}
                <div className="pt-2 border-t border-amber-500/10 space-y-1">
                  <span className="text-[10px] font-bold tracking-wider text-amber-700 dark:text-amber-400 uppercase block">
                    ।। {cardLanguage === 'pb' ? 'ਆਤਮ-ਚਿੰਤਨ' : cardLanguage === 'en' ? 'Self-Inquiry' : 'आत्म-चिंतन'} ।।
                  </span>
                  <p className="text-xs text-neutral-700 dark:text-neutral-300 italic leading-relaxed">
                    {sakhi.contemplation[cardLanguage] || sakhi.contemplation.hi}
                  </p>
                </div>

                {/* Clean Unified Footer */}
                <div className="pt-2 border-t border-dashed border-amber-500/20 text-[10px] text-amber-800/80 dark:text-amber-300/80 text-center space-y-0.5 whitespace-pre-line font-serif">
                  <p className="font-sans font-bold">{SACRED_SHARE_TEMPLATE.footer[cardLanguage].split('\n')[0]}</p>
                  <p className="font-bold">{SACRED_SHARE_TEMPLATE.footer[cardLanguage].split('\n')[1]}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pinned Bottom Action Buttons Footer (Always visible without scrolling off-screen) */}
        <div className="px-4 py-3 border-t border-black/10 dark:border-white/10 bg-amber-50/70 dark:bg-amber-950/40 shrink-0">
          {activeTab === 'image' ? (
            generatedCard ? (
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerateAndSave(true)}
                  disabled={isGenerating}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 text-white font-bold text-xs shadow-lg hover:opacity-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>
                    {cardLanguage === 'hi'
                      ? '📱 गैलरी / शेयर करें'
                      : cardLanguage === 'pb'
                      ? '📱 ਗੈਲਰੀ / ਸ਼ੇਅਰ ਕਰੋ'
                      : '📱 Save / Share'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerBlobDownload(generatedCard.objectUrl, generatedCard.fileName)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-black/10 dark:bg-white/10 hover:bg-black/15 dark:hover:bg-white/15 text-neutral-900 dark:text-neutral-100 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer border border-black/10 dark:border-white/10"
                >
                  <Download className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {cardLanguage === 'hi'
                      ? '⬇️ सीधा डाउनलोड'
                      : cardLanguage === 'pb'
                      ? '⬇️ ਸਿੱਧਾ ਡਾਊਨਲੋਡ'
                      : '⬇️ Download Image'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerateAndSave(true)}
                  disabled={isGenerating}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs shadow-lg hover:shadow-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>चित्र तैयार हो रहा है...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 shrink-0" />
                      <span>
                        {cardLanguage === 'hi'
                          ? 'चित्र डाउनलोड / शेयर करें'
                          : cardLanguage === 'pb'
                          ? 'ਤਸਵੀਰ ਡਾਊਨਲੋਡ / ਸ਼ੇਅਰ ਕਰੋ'
                          : 'Download / Share Card'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('text')}
                  className="py-2.5 px-3 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-neutral-800 dark:text-neutral-200 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer border border-black/10 dark:border-white/10 shrink-0"
                >
                  <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {cardLanguage === 'hi' ? '📝 टेक्स्ट शेयर' : cardLanguage === 'pb' ? '📝 ਟੈਕਸਟ ਸ਼ੇਅਰ' : '📝 Share Text'}
                  </span>
                </button>
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] sm:text-xs shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {cardLanguage === 'hi' ? 'WhatsApp शेयर' : cardLanguage === 'pb' ? 'WhatsApp ਸ਼ੇਅਰ' : 'WhatsApp'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShareNativeText}
                className="py-2 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-[11px] sm:text-xs shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {cardLanguage === 'hi' ? 'अन्य ऐप्स शेयर' : cardLanguage === 'pb' ? 'ਹੋਰ ਐਪਸ ਸ਼ੇਅਰ' : 'Share App'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="py-2 px-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-neutral-900 dark:text-neutral-100 font-bold text-[11px] transition flex items-center justify-center gap-1 cursor-pointer border border-black/10 dark:border-white/10"
              >
                {copiedSuccess ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Copy className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                <span className="truncate">
                  {copiedSuccess 
                    ? (cardLanguage === 'hi' ? 'कॉपी हो गया!' : 'Copied!')
                    : (cardLanguage === 'hi' ? 'संपूर्ण कॉपी' : cardLanguage === 'pb' ? 'ਪੂਰਾ ਕਾਪੀ' : 'Copy Full')}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyVerseOnly}
                className="py-2 px-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-neutral-900 dark:text-neutral-100 font-bold text-[11px] transition flex items-center justify-center gap-1 cursor-pointer border border-black/10 dark:border-white/10"
              >
                {copiedVerseOnly ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Copy className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                <span className="truncate">
                  {copiedVerseOnly 
                    ? (cardLanguage === 'hi' ? 'साखी कॉपी!' : 'Copied!')
                    : (cardLanguage === 'hi' ? 'केवल साखी कॉपी' : cardLanguage === 'pb' ? 'ਮੂਲ ਸਾਖੀ ਕਾਪੀ' : 'Copy Verse')}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
