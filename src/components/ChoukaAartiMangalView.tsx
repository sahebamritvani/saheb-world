import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  HeartHandshake,
  Music2,
  Scroll,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { AUTHENTIC_AARTI_DEFAULTS, AartiSection } from './AartiSanctuary';
import { CHOUKA_SECTIONS } from './ChoukaAartiVidhiModal';
import { getNitnemSectionById } from '../data/nitnemData';
import { ambientReaderAudio, speechReciter } from '../services/audioDhun';
import { sacredHaptics } from '../services/haptics';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  getInjectedGranthChapters,
} from '../services/adminSlotInjectorStore';
import {
  SAHEB_SLOT_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  getSlotBuiltinOverrides,
  getSlotDeletedIds,
} from '../utils/sahebDataStore';
import { stripSmartPasteTags } from '../utils/textSanitizer';
import { buildStandardShareText } from '../services/shareTemplate';

interface ChoukaAartiMangalViewProps {
  language: Language;
  onClose?: () => void;
}

type ChoukaTab = 'aarti' | 'mangal' | 'ardas';

const ARDAS_TEXT: Record<Language, { title: string; subtitle: string; stanzas: string[] }> = {
  hi: {
    title: 'पावन बंदगी अरदास एवं चौका समर्पण प्रार्थना',
    subtitle: 'सत्यनाम स्मरण व चौका-आरती उपरांत संपूर्ण विश्व कल्याण हेतु विनम्र अरदास',
    stanzas: [
      '🌹 ।। सत्यनाम ।। 🌹',
      'हे बंदीछोड़ सतगुरु कबीर साहेब! हे धनी धर्मदास साहेब जी! हे वंश बयालीस के समस्त पावन आचार्यों!',
      'हमारी अज्ञानता, त्रुटि और प्रमाद को क्षमा कर हमें अपने श्रीचरणों की अटल भक्ति एवं सत्यनाम का दृढ़ भरोसा प्रदान करें।',
      'संसार के समस्त जीवों में दया, सत्य, अहिंसा, शील, क्षमा और संतोष का वास हो। सभी व्यसन-विकारों से मुक्त होकर सात्विक मार्ग पर अग्रसर हों।',
      'चौका-आरती व मंगल पाठ की यह पावन साधना सर्व जीवों के कल्याण, शांति एवं अमरलोक पथ की प्रेरक बने।',
      '।। साहेब बंदगी साहेब ।। 🙏',
    ],
  },
  pb: {
    title: 'ਪਾਵਨ ਬੰਦਗੀ ਅਰਦਾਸ ਅਤੇ ਚੌਕਾ ਸਮਰਪਣ ਪ੍ਰਾਰਥਨਾ',
    subtitle: 'ਸਤਯਨਾਮ ਸਿਮਰਨ ਤੇ ਚੌਕਾ-ਆਰਤੀ ਉਪਰੰਤ ਸਰਬੱਤ ਦੇ ਭਲੇ ਲਈ ਨਿਮਰ ਅਰਦਾਸ',
    stanzas: [
      '🌹 ।। ਸਤਯਨਾਮ ।। 🌹',
      'ਹੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਹੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ! ਹੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਦੇ ਸਮੂਹ ਪਾਵਨ ਆਚਾਰਯ!',
      'ਸਾਡੀਆਂ ਭੁੱਲਾਂ-ਚੁੱਕਾਂ ਬਖਸ਼ ਕੇ ਸਾਨੂੰ ਆਪਣੇ ਪਾਵਨ ਚਰਨਾਂ ਦੀ ਅਟੱਲ ਭਗਤੀ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਦ੍ਰਿੜ੍ਹ ਆਸਰਾ ਪ੍ਰਦਾਨ ਕਰੋ।',
      'ਸੰਸਾਰ ਦੇ ਸਾਰੇ ਜੀਵਾਂ ਵਿੱਚ ਦਇਆ, ਸੱਚ, ਅਹਿੰਸਾ, ਸ਼ੀਲ, ਖਿਮਾ ਤੇ ਸੰਤੋਖ ਦਾ ਵਾਸ ਹੋਵੇ ਅਤੇ ਸਭ ਨਸ਼ਿਆਂ ਤੋਂ ਮੁਕਤ ਹੋ ਕੇ ਸਾਤਵਿਕ ਜੀਵਨ ਜਿਊਣ।',
      'ਚੌਕਾ-ਆਰਤੀ ਅਤੇ ਮੰਗਲ ਪਾਠ ਦੀ ਇਹ ਪਾਵਨ ਸਾਧਨਾ ਸਰਬੱਤ ਦੇ ਕਲਿਆਣ ਤੇ ਅਮਰਲੋਕ ਮਾਰਗ ਦੀ ਪ੍ਰੇਰਕ ਬਣੇ।',
      '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏',
    ],
  },
  en: {
    title: 'Sacred Bandagi Ardas & Chouka Surrender Prayer',
    subtitle: 'Humble prayer for universal peace and Satyanaam grace after Chouka Aarti & Mangal Path',
    stanzas: [
      '🌹 || Satyanaam || 🌹',
      'O Bandichhor Satguru Kabir Saheb! O Dhani Dharmadas Saheb Ji! O Sacred Acharyas of Vansh Bayalis!',
      'Forgive our shortcomings and bless us with steadfast devotion at Your lotus feet and unwavering faith in Satyanaam.',
      'May compassion, truth, non-violence, humility, forgiveness, and contentment dwell in all beings, freeing everyone from addictions and sorrow.',
      'May this sacred Chouka Aarti and Mangal Path bring peace, harmony, and spiritual awakening to all.',
      '|| Saheb Bandagi Saheb || 🙏',
    ],
  },
};

export const ChoukaAartiMangalView: React.FC<ChoukaAartiMangalViewProps> = ({ language }) => {
  const { theme, isDarkMode } = useAppTheme();
  const [activeTab, setActiveTab] = useState<ChoukaTab>('aarti');
  const [selectedAartiKey, setSelectedAartiKey] = useState<AartiSection>('aarti1');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [isDhunOn, setIsDhunOn] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [syncVersion, setSyncVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setSyncVersion((v) => v + 1);
    const onSlotUpdated = (e: Event) => {
      const sn = (e as CustomEvent<{ slotNumber?: number | 'all' }>).detail?.slotNumber;
      if (!sn || sn === 'all' || sn === 22) refresh();
    };
    const onStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === SAHEB_LOCAL_STORAGE_KEY ||
        e.key.includes('saheb_world_injected_data') ||
        e.key.includes('sahebworld_admin_slot')
      ) {
        refresh();
      }
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
      speechReciter.stop();
      ambientReaderAudio.stop();
    };
  }, []);

  const slot22DeletedSet = useMemo(() => new Set(getSlotDeletedIds(22)), [syncVersion]);
  const slot22Overrides = useMemo(() => getSlotBuiltinOverrides(22), [syncVersion]);

  const mangalVerses = useMemo(() => {
    const mangalSecVerses = getNitnemSectionById('poono-4')?.verses || [];
    const kahraSecVerses = getNitnemSectionById('poono-3')?.verses || [];
    return [...mangalSecVerses, ...kahraSecVerses]
      .filter((v) => !slot22DeletedSet.has(String(v.id)))
      .map((v) => {
        const ov = slot22Overrides[String(v.id)];
        if (!ov) return v;
        const ovLines = ov.lines && typeof ov.lines === 'object' ? (ov.lines as Record<string, unknown>) : null;
        const cleanArr = (arr: unknown, fb: string[]) =>
          Array.isArray(arr) && arr.length > 0
            ? arr.map((l) => stripSmartPasteTags(String(l ?? ''))).filter(Boolean)
            : fb;
        const ovBhav = ov.bhavarth && typeof ov.bhavarth === 'object' ? (ov.bhavarth as Record<string, unknown>) : null;
        return {
          ...v,
          lines: ovLines
            ? {
                hi: cleanArr(ovLines.hi, v.lines.hi),
                pb: cleanArr(ovLines.pb, v.lines.pb ?? v.lines.hi),
                en: cleanArr(ovLines.en, v.lines.en ?? v.lines.hi),
              }
            : v.lines,
          bhavarth: ovBhav
            ? {
                hi: stripSmartPasteTags(String(ovBhav.hi ?? '')) || v.bhavarth?.hi || '',
                pb: stripSmartPasteTags(String(ovBhav.pb ?? '')) || v.bhavarth?.pb || '',
                en: stripSmartPasteTags(String(ovBhav.en ?? '')) || v.bhavarth?.en || '',
              }
            : v.bhavarth,
        };
      });
  }, [slot22DeletedSet, slot22Overrides]);

  const injectedSlot22Chapters = useMemo(() => {
    const raw = getInjectedGranthChapters('slot-22-bhajan-repository') || [];
    return raw.filter((ch) => !ch.id || !slot22DeletedSet.has(ch.id));
  }, [syncVersion, slot22DeletedSet]);

  const aartiTabs: Array<{ id: AartiSection; label: { hi: string; pb: string; en: string } }> = [
    { id: 'aarti1', label: { hi: 'आरती-१ (जय जय सत्य कबीर)', pb: 'ਆਰਤੀ-੧ (ਜੈ ਜੈ ਸਤਯ ਕਬੀਰ)', en: 'Aarti 1 (Jai Jai Satya Kabir)' } },
    { id: 'aarti2', label: { hi: 'आरती-२ (आरती हो साहेब)', pb: 'ਆਰਤੀ-੨ (ਆਰਤੀ ਹੋ ਸਾਹੇਬ)', en: 'Aarti 2 (Aarti Ho Saheb)' } },
    { id: 'aarti3', label: { hi: 'आरती-३ (जय जय श्री गुरुदेव)', pb: 'ਆਰਤੀ-੩ (ਜੈ ਜੈ ਸ਼੍ਰੀ ਗੁਰੂਦੇਵ)', en: 'Aarti 3 (Jai Jai Shri Gurudev)' } },
  ];

  const handleToggleRecite = (key: string, text: string) => {
    sacredHaptics.lightTap();
    if (speakingKey === key) {
      speechReciter.stop();
      setSpeakingKey(null);
      return;
    }
    setSpeakingKey(key);
    speechReciter.speak(
      text,
      language,
      () => setSpeakingKey(null),
      () => setSpeakingKey(null)
    );
  };

  const handleToggleAmbient = () => {
    sacredHaptics.lightTap();
    if (isDhunOn) {
      ambientReaderAudio.stop();
      setIsDhunOn(false);
    } else {
      ambientReaderAudio.start('tanpura');
      setIsDhunOn(true);
    }
  };

  const handleCopy = async (key: string, title: string, body: string) => {
    sacredHaptics.lightTap();
    const formatted = buildStandardShareText({
      text: `${title}\n\n${body}`,
      language,
      source:
        language === 'pb'
          ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ ਤੇ ਮੰਗਲ ਪਾਠ'
          : language === 'en'
          ? 'Satguru Kabir Pawan Chouka Aarti & Mangal Path'
          : 'सतगुरु कबीर पावन चौका आरती एवं मंगल पाठ',
    });
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {}
  };

  const choukaGuide = CHOUKA_SECTIONS[language] || CHOUKA_SECTIONS.hi;
  const activeAartiText = AUTHENTIC_AARTI_DEFAULTS[selectedAartiKey]?.[language] || AUTHENTIC_AARTI_DEFAULTS.aarti1.hi;
  const activeArdas = useMemo(() => {
    const base = ARDAS_TEXT[language] || ARDAS_TEXT.hi;
    const ov = slot22Overrides['chouka-ardas-main'];
    if (!ov) return base;
    const ovTitle = ov.title && typeof ov.title === 'object' ? (ov.title as Record<string, unknown>) : null;
    const ovBhav = ov.bhavarth && typeof ov.bhavarth === 'object' ? (ov.bhavarth as Record<string, unknown>) : null;
    const ovLines = ov.lines && typeof ov.lines === 'object' ? (ov.lines as Record<string, unknown>) : null;
    const customStanzasRaw = ovLines?.[language] ?? ovLines?.hi;
    const customStanzas = Array.isArray(customStanzasRaw) && customStanzasRaw.length > 0
      ? customStanzasRaw.map((l) => stripSmartPasteTags(String(l ?? ''))).filter(Boolean)
      : base.stanzas;
    return {
      title: ovTitle ? stripSmartPasteTags(String(ovTitle[language] ?? ovTitle.hi ?? '')) || base.title : base.title,
      subtitle: ovBhav ? stripSmartPasteTags(String(ovBhav[language] ?? ovBhav.hi ?? '')) || base.subtitle : base.subtitle,
      stanzas: customStanzas,
    };
  }, [language, slot22Overrides]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 pb-10 animate-fadeIn">
      {/* Sacred Banner */}
      <div
        style={{
          background: isDarkMode
            ? 'linear-gradient(135deg, rgba(139,37,0,0.32), rgba(217,119,6,0.16))'
            : 'linear-gradient(135deg, #FFFDF7, #FEF3C7)',
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-lg text-center space-y-3"
      >
        <p style={{ color: theme.sacredMaroon }} className="text-xs sm:text-sm font-black font-serif">
          {language === 'pb' ? '🌹 ।। ਸਤਯਨਾਮ ।। 🌹' : language === 'en' ? '🌹 || Satyanaam || 🌹' : '🌹 ।। सत्यनाम ।। 🌹'}
        </p>
        <h2 style={{ color: theme.sacredMaroon }} className="text-xl sm:text-3xl font-black font-serif">
          {language === 'pb'
            ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ ਤੇ ਮੰਗਲ ਪਾਠ'
            : language === 'en'
            ? 'Satguru Kabir Pawan Chouka Aarti & Mangal Path'
            : 'सतगुरु कबीर पावन चौका आरती एवं मंगल पाठ'}
        </h2>
        <p className="text-xs sm:text-sm font-serif opacity-90 max-w-2xl mx-auto">
          {language === 'pb'
            ? 'ਚੌਕਾ-ਆਰਤੀ, ਪੂਨੋ ਮੰਗਲ ਪਾਠ ਤੇ ਪਾਵਨ ਅਰਦਾਸ ਦਾ ਸੰਪੂਰਨ ਸਾਤਵਿਕ ਅਨੁਸ਼ਠਾਨ।'
            : language === 'en'
            ? 'Complete Chouka Aarti, Poonam Mangal Path, and sacred Bandagi Ardas sanctuary.'
            : 'सात्विक चौका-आरती, पूनो मंगल पाठ एवं पावन बंदगी अरदास का संपूर्ण आध्यात्मिक संगम।'}
        </p>

        {/* Primary Tab Switcher + Tanpura Toggle */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {(
            [
              { id: 'aarti', icon: Flame, label: { hi: 'चौका आरती', pb: 'ਚੌਕਾ ਆਰਤੀ', en: 'Chouka Aarti' } },
              { id: 'mangal', icon: Scroll, label: { hi: 'मंगल पाठ', pb: 'ਮੰਗਲ ਪਾਠ', en: 'Mangal Path' } },
              { id: 'ardas', icon: HeartHandshake, label: { hi: 'पावन अरदास', pb: 'ਪਾਵਨ ਅਰਦਾਸ', en: 'Sacred Ardas' } },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setActiveTab(tab.id);
                }}
                style={{
                  backgroundColor: active ? theme.buttonPrimaryBg : isDarkMode ? '#1A140F' : '#FFFFFF',
                  borderColor: active ? theme.buttonPrimaryBg : theme.accentGold,
                  color: active ? theme.buttonPrimaryText : theme.sacredMaroon,
                }}
                className="min-h-[40px] px-4 py-2 rounded-2xl border font-bold font-serif text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label[language] || tab.label.hi}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleToggleAmbient}
            style={{
              backgroundColor: isDhunOn ? '#065F46' : theme.bgSecondary,
              borderColor: isDhunOn ? '#059669' : theme.cardBorder,
              color: isDhunOn ? '#FFFFFF' : theme.textPrimary,
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-2xl border font-bold font-serif text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            <Music2 className={`w-4 h-4 ${isDhunOn ? 'animate-spin' : ''}`} />
            <span>
              {isDhunOn
                ? language === 'pb'
                  ? 'ਤਾਨਪੁਰਾ ਬੰਦ ਕਰੋ'
                  : language === 'en'
                  ? 'Stop Tanpura'
                  : 'तानपुरा बंद करें'
                : language === 'pb'
                ? 'ਤਾਨਪੁਰਾ ਨਾਦ'
                : language === 'en'
                ? 'Tanpura Naad'
                : 'तानपुरा नाद'}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Chouka Aarti + Ritual Steps */}
      {activeTab === 'aarti' && (
        <div className="space-y-5">
          <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold, color: theme.textPrimary }}
            className="rounded-3xl border-2 p-5 sm:p-7 shadow-md space-y-4"
          >
            {/* Select Aarti 1/2/3 */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: theme.cardBorder }}>
              <div className="flex flex-wrap gap-2">
                {aartiTabs.map((item) => {
                  const active = selectedAartiKey === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedAartiKey(item.id)}
                      style={{
                        backgroundColor: active ? theme.accentGoldLight : theme.bgSecondary,
                        borderColor: active ? theme.accentGold : theme.cardBorder,
                        color: active ? theme.sacredMaroon : theme.textPrimary,
                      }}
                      className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif cursor-pointer transition"
                    >
                      {item.label[language] || item.label.hi}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleRecite(`aarti-${selectedAartiKey}`, activeAartiText)}
                  style={{
                    backgroundColor: speakingKey === `aarti-${selectedAartiKey}` ? theme.buttonPrimaryBg : theme.stepActiveBg,
                    borderColor: theme.accentGold,
                    color: speakingKey === `aarti-${selectedAartiKey}` ? theme.buttonPrimaryText : theme.sacredMaroon,
                  }}
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {speakingKey === `aarti-${selectedAartiKey}` ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>
                    {speakingKey === `aarti-${selectedAartiKey}`
                      ? language === 'en'
                        ? 'Stop'
                        : 'रोकें'
                      : language === 'pb'
                      ? 'ਆਰਤੀ ਸੁਣੋ'
                      : language === 'en'
                      ? 'Recite'
                      : 'आरती सुनें'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('aarti', 'पावन चौका आरती', activeAartiText)}
                  style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'aarti' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'aarti' ? (language === 'en' ? 'Copied' : 'कॉपी हुआ') : (language === 'en' ? 'Copy' : 'कॉपी')}</span>
                </button>
              </div>
            </div>

            <div
              style={{
                backgroundColor: isDarkMode ? 'rgba(217,119,6,0.08)' : '#FFFDF5',
                borderColor: theme.accentGold,
              }}
              className="p-5 sm:p-6 rounded-2xl border text-center space-y-2 whitespace-pre-line font-serif text-base sm:text-lg leading-relaxed"
            >
              {activeAartiText}
            </div>
          </div>

          {/* Chouka Vidhi Summary Steps */}
          <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
            className="rounded-3xl border p-5 sm:p-7 shadow-sm space-y-4"
          >
            <h3 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-xl font-black font-serif">
              {choukaGuide.stepsTitle}
            </h3>
            <p className="text-xs sm:text-sm font-serif opacity-85 leading-relaxed">{choukaGuide.introDesc}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {choukaGuide.steps.map((s, idx) => (
                <div
                  key={idx}
                  style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                  className="p-3.5 rounded-2xl border space-y-1"
                >
                  <h4 style={{ color: theme.sacredMaroon }} className="text-xs sm:text-sm font-black font-serif">
                    {s.step}
                  </h4>
                  <p className="text-xs font-serif opacity-90 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Mangal Path & Kahra */}
      {activeTab === 'mangal' && (
        <div className="space-y-4">
          {mangalVerses.map((v, idx) => {
            const lines = v.lines[language]?.length ? v.lines[language] : v.lines.hi;
            const meaning = v.bhavarth?.[language] || v.bhavarth?.hi || '';
            const reciteId = `mangal-${v.id}`;
            return (
              <div
                key={v.id}
                style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
                className="rounded-3xl border p-5 sm:p-6 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: theme.accentGoldLight, color: theme.sacredMaroon }}
                    className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold"
                  >
                    #{String(idx + 1).padStart(2, '0')} • {v.type === 'mangal' ? 'मंगल पाठ' : 'कहरा'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleRecite(reciteId, `${lines.join('\n')}\n\n${meaning}`)}
                    style={{
                      backgroundColor: speakingKey === reciteId ? theme.buttonPrimaryBg : theme.stepActiveBg,
                      borderColor: theme.accentGold,
                      color: speakingKey === reciteId ? theme.buttonPrimaryText : theme.sacredMaroon,
                    }}
                    className="px-3 py-1 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1 cursor-pointer"
                  >
                    {speakingKey === reciteId ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speakingKey === reciteId ? (language === 'en' ? 'Stop' : 'रोकें') : (language === 'en' ? 'Listen' : 'सुनें')}</span>
                  </button>
                </div>

                <div
                  style={{ backgroundColor: isDarkMode ? 'rgba(217,119,6,0.08)' : '#FFFDF5', borderColor: theme.accentGold }}
                  className="p-4 rounded-2xl border text-center space-y-1"
                >
                  {lines.map((line, lIdx) => (
                    <p key={lIdx} style={{ color: theme.sacredMaroon }} className="text-base sm:text-lg font-bold font-serif">
                      {line}
                    </p>
                  ))}
                </div>

                {meaning && (
                  <p className="text-xs sm:text-sm font-serif opacity-90 leading-relaxed px-1">
                    <b style={{ color: theme.sacredMaroon }}>
                      {language === 'pb' ? 'ਭਾਵਾਰਥ:' : language === 'en' ? 'Meaning:' : 'भावार्थ:'}
                    </b>{' '}
                    {meaning}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Sacred Ardas + Slot #22 Injected Items */}
      {activeTab === 'ardas' && (
        <div
          style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold, color: theme.textPrimary }}
          className="rounded-3xl border-2 p-5 sm:p-7 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: theme.cardBorder }}>
            <div>
              <h3 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-xl font-black font-serif">
                {activeArdas.title}
              </h3>
              <p className="text-xs font-serif opacity-80">{activeArdas.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleRecite('ardas-main', activeArdas.stanzas.join('\n'))}
                style={{
                  backgroundColor: speakingKey === 'ardas-main' ? theme.buttonPrimaryBg : theme.stepActiveBg,
                  borderColor: theme.accentGold,
                  color: speakingKey === 'ardas-main' ? theme.buttonPrimaryText : theme.sacredMaroon,
                }}
                className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1.5 cursor-pointer"
              >
                {speakingKey === 'ardas-main' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{speakingKey === 'ardas-main' ? (language === 'en' ? 'Stop' : 'रोकें') : (language === 'en' ? 'Listen' : 'अरदास सुनें')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy('ardas', activeArdas.title, activeArdas.stanzas.join('\n'))}
                style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
                className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'ardas' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'ardas' ? (language === 'en' ? 'Copied' : 'कॉपी हुआ') : (language === 'en' ? 'Copy' : 'कॉपी')}</span>
              </button>
            </div>
          </div>

          <div
            style={{ backgroundColor: isDarkMode ? 'rgba(217,119,6,0.08)' : '#FFFDF5', borderColor: theme.accentGold }}
            className="p-5 sm:p-6 rounded-2xl border text-center space-y-3 font-serif text-sm sm:text-base leading-relaxed"
          >
            {activeArdas.stanzas.map((line, idx) => (
              <p
                key={idx}
                className={idx === 0 || idx === activeArdas.stanzas.length - 1 ? 'font-black text-base sm:text-lg' : ''}
                style={idx === 0 || idx === activeArdas.stanzas.length - 1 ? { color: theme.sacredMaroon } : undefined}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Live Injected Entries for Slot #22 */}
      {injectedSlot22Chapters.length > 0 && (
        <div
          style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold, color: theme.textPrimary }}
          className="rounded-3xl border-2 p-5 sm:p-6 shadow-md space-y-4"
        >
          <h3 style={{ color: theme.sacredMaroon }} className="text-base sm:text-lg font-black font-serif flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>
              {language === 'pb'
                ? 'ਵਧੀਕ ਚੌਕਾ ਆਰਤੀ / ਮੰਗਲ ਪਾਠ ਪ੍ਰਵਿਸ਼ਟੀਆਂ'
                : language === 'en'
                ? 'Added Chouka Aarti & Mangal Path Verses'
                : 'अतिरिक्त चौका आरती एवं मंगल पाठ प्रविष्टियाँ'}
            </span>
          </h3>
          <div className="space-y-3">
            {injectedSlot22Chapters.map((ch) =>
              ch.verses.map((v, vIdx) => (
                <div
                  key={`${ch.id}-${vIdx}`}
                  style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                  className="p-4 rounded-2xl border space-y-2"
                >
                  <h4 style={{ color: theme.sacredMaroon }} className="text-sm font-black font-serif">
                    {stripSmartPasteTags(ch.title[language] || ch.title.hi)}
                  </h4>
                  <div className="space-y-1 font-serif text-sm sm:text-base">
                    {(v.lines[language]?.length ? v.lines[language] : v.lines.hi).map((l, i) => (
                      <p key={i}>{stripSmartPasteTags(l)}</p>
                    ))}
                  </div>
                  {(v.bhavarth?.[language] || v.bhavarth?.hi) && (
                    <p className="text-xs font-serif opacity-85 pt-1">
                      {stripSmartPasteTags(v.bhavarth?.[language] || v.bhavarth?.hi || '')}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
