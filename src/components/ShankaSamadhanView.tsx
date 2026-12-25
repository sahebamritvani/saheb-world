import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { PANTHIC_QA_LIST } from './ChoukaAartiVidhiModal';
import {
  AssistantSearchResults,
  QUICK_ASSISTANT_TOPICS,
  preloadOfflineScriptureVault,
  searchOfflineScriptures,
} from '../services/localScriptureAssistant';
import { speechReciter } from '../services/audioDhun';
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

interface ShankaSamadhanViewProps {
  language: Language;
  onClose?: () => void;
}

interface QaItem {
  id: string;
  category: 'tattva' | 'sadhana' | 'chouka' | 'maryada';
  question: { hi: string; pb: string; en: string };
  answer: { hi: string; pb: string; en: string };
  vachan?: { hi: string; pb: string; en: string };
  isInjected?: boolean;
}

const CORE_SPIRITUAL_QA: QaItem[] = [
  {
    id: 'qa-satyanaam',
    category: 'tattva',
    question: {
      hi: 'सत्यनाम क्या है और इसका निरंतर सुमिरन क्यों सर्वोपरि माना गया है?',
      pb: 'ਸਤਯਨਾਮ ਕੀ ਹੈ ਅਤੇ ਇਸਦਾ ਨਿਰੰਤਰ ਸਿਮਰਨ ਕਿਉਂ ਸਰਵੋਤਮ ਮੰਨਿਆ ਗਿਆ ਹੈ?',
      en: 'What is Satyanaam and why is its constant remembrance considered supreme?',
    },
    answer: {
      hi: 'सत्यनाम वह अविनाशी, निराकार सारशब्द है जो सृष्टि के निर्माण से पूर्व भी था और सदैव रहेगा। सतगुरु कबीर साहेब के अनुसार समस्त वेदों, शास्त्रों, तीर्थों और तपस्याओं का परम सार एक सत्यनाम का अंतर-सुमिरन ही है।',
      pb: 'ਸਤਯਨਾਮ ਉਹ ਅਵਿਨਾਸ਼ੀ ਸਾਰਸ਼ਬਦ ਹੈ ਜੋ ਸ੍ਰਿਸ਼ਟੀ ਤੋਂ ਪਹਿਲਾਂ ਵੀ ਸੀ ਤੇ ਸਦਾ ਰਹੇਗਾ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਨੁਸਾਰ ਸਾਰੀ ਸਾਧਨਾ ਦਾ ਮੂਲ ਸਾਰ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਅੰਦਰੂਨੀ ਸਿਮਰਨ ਹੀ ਹੈ।',
      en: 'Satyanaam is the imperishable primal essence beyond form and time. According to Satguru Kabir Saheb, continuous inner remembrance of Satyanaam is the highest essence of all spiritual disciplines.',
    },
    vachan: {
      hi: 'सब तीरथ बरत औ दाना, सतगुरु शब्द बिना नहीं पाना । एक सत्यनाम जपो रे भाई, जा से अमरापुर घर जाई ॥',
      pb: 'ਸਬ ਤੀਰਥ ਬਰਤ ਔ ਦਾਨਾ, ਸਤਗੁਰੂ ਸ਼ਬਦ ਬਿਨਾ ਨਹੀਂ ਪਾਨਾ । ਏਕ ਸਤਯਨਾਮ ਜਪੋ ਰੇ ਭਾਈ, ਜਾ ਸੇ ਅਮਰਾਪੁਰ ਘਰ ਜਾਈ ॥',
      en: 'All pilgrimages and austerities remain incomplete without the Satguru’s Word; chant the One Satyanaam to attain the immortal abode.',
    },
  },
  {
    id: 'qa-satguru',
    category: 'tattva',
    question: {
      hi: 'सच्चे सतगुरु की पहचान क्या है और जीव के जीवन में गुरु कृपा का क्या महत्व है?',
      pb: 'ਸੱਚੇ ਸਤਗੁਰੂ ਦੀ ਪਛਾਣ ਕੀ ਹੈ ਅਤੇ ਜੀਵਨ ਵਿੱਚ ਗੁਰੂ ਕਿਰਪਾ ਦਾ ਕੀ ਮਹੱਤਵ ਹੈ?',
      en: 'How do we recognize a true Satguru and why is the Satguru’s grace essential?',
    },
    answer: {
      hi: 'सच्चे सतगुरु वे हैं जो पर-निंदा, लोभ और पाखंड से मुक्त रहकर शिष्य को बाहर भटकाने के बजाय उसके ही घट (अंतर्मन) में सत्यनाम का भेद और दया-क्षमा-शील का सद्आचरण सिखाते हैं।',
      pb: 'ਸੱਚੇ ਸਤਗੁਰੂ ਉਹ ਹਨ ਜੋ ਲੋਭ ਅਤੇ ਪਾਖੰਡ ਤੋਂ ਰਹਿਤ ਹੋ ਕੇ ਸ਼ਿਸ਼ ਨੂੰ ਬਾਹਰ ਭਟਕਾਉਣ ਦੀ ਬਜਾਏ ਉਸਦੇ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਭੇਦ ਤੇ ਦਇਆ-ਖਿਮਾ ਸਿਖਾਉਂਦੇ ਹਨ।',
      en: 'A true Satguru is free from greed and ostentation, guiding seekers inward to awaken Satyanaam and embody compassion, forgiveness, and humility.',
    },
    vachan: {
      hi: 'गुरु बिन ज्ञान न उपजै, गुरु बिन मिलै न मोष । गुरु बिन लखै न सत्य को, गुरु बिन मिटै न दोष ॥',
      pb: 'ਗੁਰੂ ਬਿਨ ਗਿਆਨ ਨ ਉਪਜੈ, ਗੁਰੂ ਬਿਨ ਮਿਲੈ ਨ ਮੋਸ਼ । ਗੁਰੂ ਬਿਨ ਲਖੈ ਨ ਸਤਯ ਕੋ, ਗੁਰੂ ਬਿਨ ਮਿਟੈ ਨ ਦੋਸ਼ ॥',
      en: 'Without the Satguru wisdom does not dawn, nor are inner flaws dissolved; without the Satguru, eternal Truth remains unseen.',
    },
  },
  {
    id: 'qa-mind-anger',
    category: 'sadhana',
    question: {
      hi: 'मन की चंचलता, क्रोध और चिंता को शांत करने का सतगुरु कबीर साहेब द्वारा बताया गया सहज उपाय क्या है?',
      pb: 'ਮਨ ਦੀ ਚੰਚਲਤਾ, ਕ੍ਰੋਧ ਅਤੇ ਚਿੰਤਾ ਨੂੰ ਸ਼ਾਂਤ ਕਰਨ ਦਾ ਸਹਿਜ ਉਪਾਅ ਕੀ ਹੈ?',
      en: 'What simple method did Satguru Kabir Saheb teach to calm restlessness, anger, and worry?',
    },
    answer: {
      hi: 'अहंकार कम करना, मीठी व संयत वाणी बोलना, क्षमा-भाव धारण करना और श्वास-श्वास में सत्यनाम का शांत सुमिरन करना मन की अशांति मिटाने की अचूक औषधि है। जहाँ क्षमा है, वहाँ प्रभु का वास है।',
      pb: 'ਹੰਕਾਰ ਘਟਾਉਣਾ, ਮਿੱਠੇ ਬੋਲ ਬੋਲਣੇ, ਖਿਮਾ ਧਾਰਨ ਕਰਨੀ ਅਤੇ ਹਰ ਸੁਆਸ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸ਼ਾਂਤ ਸਿਮਰਨ ਕਰਨਾ ਮਨ ਦੀ ਅਸ਼ਾਂਤੀ ਮਿਟਾਉਣ ਦੀ ਅਚੂਕ ਦਵਾਈ ਹੈ।',
      en: 'Lowering ego, speaking gently, practicing forgiveness, and abiding in mindful Satyanaam remembrance soothe restlessness and extinguish anger.',
    },
    vachan: {
      hi: 'जहाँ दया तहाँ धर्म है, जहाँ लोभ तहाँ पाप । जहाँ क्रोध तहाँ काल है, जहाँ क्षमा तहाँ आप ॥',
      pb: 'ਜਹਾਂ ਦਇਆ ਤਹਾਂ ਧਰਮ ਹੈ, ਜਹਾਂ ਲੋਭ ਤਹਾਂ ਪਾਪ । ਜਹਾਂ ਕ੍ਰੋਧ ਤਹਾਂ ਕਾਲ ਹੈ, ਜਹਾਂ ਖਿਮਾ ਤਹਾਂ ਆਪ ॥',
      en: 'Where mercy dwells, there is righteousness; where forgiveness dwells, there abides the Divine.',
    },
  },
  {
    id: 'qa-ahimsa-satvik',
    category: 'maryada',
    question: {
      hi: 'कबीर पंथ में अहिंसा, शाकाहार और व्यसन-मुक्ति (नशामुक्ति) को इतना अनिवार्य क्यों बताया गया है?',
      pb: 'ਕਬੀਰ ਪੰਥ ਵਿੱਚ ਅਹਿੰਸਾ, ਸ਼ਾਕਾਹਾਰ ਅਤੇ ਨਸ਼ਾਮੁਕਤੀ ਨੂੰ ਇੰਨਾ ਜ਼ਰੂਰੀ ਕਿਉਂ ਦੱਸਿਆ ਗਿਆ ਹੈ?',
      en: 'Why are non-violence, vegetarianism, and freedom from intoxicants emphasized in Kabir Panth?',
    },
    answer: {
      hi: 'प्रत्येक प्राणी में एक ही साहेब की ज्योति विद्यमान है। दया, करुणा और शुद्ध सात्विक आहार के बिना मन निर्मल नहीं होता और न ही सुमिरन में शांति उतरती है। नशामुक्ति और अहिंसा शुद्ध भक्ति की पहली सीढ़ी है।',
      pb: 'ਹਰ ਜੀਵ ਵਿੱਚ ਇੱਕੋ ਸਾਹੇਬ ਦੀ ਜੋਤਿ ਵੱਸਦੀ ਹੈ। ਦਇਆ, ਕਰੁਣਾ ਅਤੇ ਸ਼ੁੱਧ ਸਾਤਵਿਕ ਭੋਜਨ ਤੋਂ ਬਿਨਾਂ ਮਨ ਨਿਰਮਲ ਨਹੀਂ ਹੁੰਦਾ। ਨਸ਼ਾਮੁਕਤੀ ਅਤੇ ਅਹਿੰਸਾ ਸੱਚੀ ਭਗਤੀ ਦੀ ਪਹਿਲੀ ਪੌੜੀ ਹੈ।',
      en: 'Every living being carries the same divine spark. Without compassion, pure vegetarian living, and sobriety, the mind cannot attain the clarity needed for deep Sumiran.',
    },
    vachan: {
      hi: 'कबीर भंग माछली सुरा पान जो खाँहि । तीरथ बरत नेम कीये ते सबै रसातल जाँहि ॥',
      pb: 'ਕਬੀਰ ਭੰਗ ਮਾਛਲੀ ਸੁਰਾ ਪਾਨ ਜੋ ਖਾਂਹਿ । ਤੀਰਥ ਬਰਤ ਨੇਮ ਕੀਏ ਤੇ ਸਭੈ ਰਸਾਤਲ ਜਾਂਹਿ ॥',
      en: 'Without purity of diet and abstinence from intoxicants and cruelty, outer vows yield no spiritual fruit.',
    },
  },
  ...PANTHIC_QA_LIST.map((item, idx) => ({
    id: `panthic-${idx + 1}`,
    category: 'chouka' as const,
    question: item.q,
    answer: item.a,
  })),
];

export const ShankaSamadhanView: React.FC<ShankaSamadhanViewProps> = ({ language }) => {
  const { theme, isDarkMode } = useAppTheme();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'tattva' | 'sadhana' | 'chouka' | 'maryada'>('all');
  const [expandedId, setExpandedId] = useState<string | null>('qa-satyanaam');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [vaultResults, setVaultResults] = useState<AssistantSearchResults | null>(null);
  const [syncVersion, setSyncVersion] = useState(0);

  useEffect(() => {
    preloadOfflineScriptureVault().catch(() => {});
    const refresh = () => setSyncVersion((v) => v + 1);
    const onSlotUpdated = (e: Event) => {
      const sn = (e as CustomEvent<{ slotNumber?: number | 'all' }>).detail?.slotNumber;
      if (!sn || sn === 'all' || sn === 23) refresh();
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
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setVaultResults(null);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(() => {
      searchOfflineScriptures(trimmed, language)
        .then((res) => {
          if (!cancelled) setVaultResults(res);
        })
        .catch(() => {});
    }, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [query, language]);

  const allQaItems = useMemo<QaItem[]>(() => {
    const deletedSet = new Set(getSlotDeletedIds(23));
    const overrides = getSlotBuiltinOverrides(23);
    const resolveTriple = (val: unknown, fb: { hi: string; pb: string; en: string }) => {
      if (!val) return fb;
      if (typeof val === 'string') {
        const clean = stripSmartPasteTags(val);
        return clean ? { hi: clean, pb: clean, en: clean } : fb;
      }
      if (typeof val === 'object' && !Array.isArray(val)) {
        const o = val as Record<string, unknown>;
        return {
          hi: stripSmartPasteTags(String(o.hi ?? '')) || fb.hi,
          pb: stripSmartPasteTags(String(o.pb ?? '')) || fb.pb,
          en: stripSmartPasteTags(String(o.en ?? '')) || fb.en,
        };
      }
      return fb;
    };

    const resolvedBuiltins = CORE_SPIRITUAL_QA
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const ov = overrides[item.id];
        if (!ov) return item;
        const ovLines = ov.lines && typeof ov.lines === 'object' ? (ov.lines as Record<string, unknown>) : null;
        const linesToText = (arr: unknown, fb: string) =>
          Array.isArray(arr) && arr.length > 0
            ? arr.map((l) => stripSmartPasteTags(String(l ?? ''))).filter(Boolean).join('\n')
            : fb;
        return {
          ...item,
          question: resolveTriple(ov.title, item.question),
          answer: resolveTriple(ov.bhavarth, item.answer),
          vachan: ovLines
            ? {
                hi: linesToText(ovLines.hi, item.vachan?.hi || ''),
                pb: linesToText(ovLines.pb, item.vachan?.pb || ''),
                en: linesToText(ovLines.en, item.vachan?.en || ''),
              }
            : item.vachan,
        };
      });

    const injectedChapters = getInjectedGranthChapters('slot-23-dhun') || [];
    const injectedQa: QaItem[] = [];
    injectedChapters.forEach((ch, cIdx) => {
      if (ch.id && deletedSet.has(ch.id)) return;
      ch.verses.forEach((v, vIdx) => {
        if (v.id && deletedSet.has(String(v.id))) return;
        const rawHi = v.lines.hi.map((l) => stripSmartPasteTags(l)).filter(Boolean);
        const rawPb = v.lines.pb.map((l) => stripSmartPasteTags(l)).filter(Boolean);
        const rawEn = v.lines.en.map((l) => stripSmartPasteTags(l)).filter(Boolean);
        const answerHi = stripSmartPasteTags(v.bhavarth?.hi || '') || rawHi.join('\n');
        const answerPb = stripSmartPasteTags(v.bhavarth?.pb || '') || rawPb.join('\n') || answerHi;
        const answerEn = stripSmartPasteTags(v.englishTranslation || v.bhavarth?.en || '') || rawEn.join('\n') || answerHi;
        injectedQa.push({
          id: `inj-qa-${cIdx}-${vIdx}`,
          category: 'tattva',
          question: {
            hi: stripSmartPasteTags(ch.title.hi),
            pb: stripSmartPasteTags(ch.title.pb),
            en: stripSmartPasteTags(ch.title.en),
          },
          answer: { hi: answerHi, pb: answerPb, en: answerEn },
          vachan:
            rawHi.length > 0 && v.bhavarth?.hi
              ? { hi: rawHi.join('\n'), pb: rawPb.join('\n'), en: rawEn.join('\n') }
              : undefined,
          isInjected: true,
        });
      });
    });
    return [...injectedQa, ...resolvedBuiltins];
  }, [syncVersion]);

  const filteredQa = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allQaItems.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      const hay = [
        item.question.hi,
        item.question.pb,
        item.question.en,
        item.answer.hi,
        item.answer.pb,
        item.answer.en,
        item.vachan?.hi || '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allQaItems, query, selectedCategory]);

  const handleToggleRecite = (id: string, text: string) => {
    sacredHaptics.lightTap();
    if (speakingId === id) {
      speechReciter.stop();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    speechReciter.speak(
      text,
      language,
      () => setSpeakingId(null),
      () => setSpeakingId(null)
    );
  };

  return (
 <div className="w-full max-w-5xl mx-auto space-y-5 pb-10 animate-fadeIn">
      {/* Header Banner */}
 <div
        style={{
          background: isDarkMode
            ? 'linear-gradient(135deg, rgba(139,37,0,0.28), rgba(217,119,6,0.14))'
            : 'linear-gradient(135deg, #FFFDF7, #FEF3C7)',
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-lg text-center space-y-3"
      >
 <h2 style={{ color: theme.sacredMaroon }} className="text-xl sm:text-3xl font-black font-serif leading-tight">
          {language === 'pb'
            ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਅਧਿਆਤਮਿਕ ਸ਼ੰਕਾ-ਸਮਾਧਾਨ ਤੇ ਸਤਗੁਰੂ ਬਚਨ'
            : language === 'en'
            ? 'Satguru Kabir Spiritual Q&A & Satguru Vachan'
            : 'सतगुरु कबीर आध्यात्मिक शंका-समाधान एवं सतगुरु वचन'}
 </h2>
 <p className="text-xs sm:text-sm font-serif opacity-90 max-w-2xl mx-auto">
          {language === 'pb'
            ? 'ਮਨ ਦੀਆਂ ਸ਼ੰਕਾਵਾਂ, ਸਾਧਨਾ ਵਿਧੀ, ਚੌਕਾ-ਆਰਤੀ ਮਰਿਆਦਾ ਤੇ ਸਤਯਨਾਮ ਤੱਤ-ਗਿਆਨ ਦੇ ਪ੍ਰਮਾਣਿਕ ਉੱਤਰ।'
            : language === 'en'
            ? 'Offline answers to spiritual questions on Satyanaam, mind peace, Chouka Vidhi, and Satguru Kabir’s teachings.'
            : 'मन की शंकाओं, सुमिरन साधना, चौका-आरती मर्यादा एवं सत्यनाम तत्त्वज्ञान के प्रमाणिक उत्तर व सतगुरु वचन।'}
 </p>

        {/* Search Input */}
 <div className="max-w-xl mx-auto pt-1 relative">
 <Search className="w-4 h-4 opacity-60 absolute left-3.5 top-1/2 -translate-y-1/2 mt-0.5 pointer-events-none" />
 <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'pb'
                ? 'ਆਪਣਾ ਪ੍ਰਸ਼ਨ ਜਾਂ ਸ਼ਬਦ ਲਿਖੋ (ਜਿਵੇਂ: ਸਤਯਨਾਮ, ਮਨ, ਕ੍ਰੋਧ, ਚੌਕਾ)...'
                : language === 'en'
                ? 'Ask or search spiritual topics (e.g. Satyanaam, anger, Chouka)...'
                : 'अपनी आध्यात्मिक शंका या विषय खोजें (जैसे: सत्यनाम, मन, क्रोध, चौका)...'
            }
            style={{
              backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-serif outline-none focus:ring-2 focus:ring-amber-500/40"
          />
 </div>

        {/* Topic Quick Chips + Categories */}
 <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {QUICK_ASSISTANT_TOPICS.map((topic) => (
 <button
              key={topic.id}
              type="button"
              onClick={() => setQuery(topic.label[language] || topic.label.hi)}
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.cardBorder,
                color: theme.sacredMaroon,
              }}
              className="px-3 py-1 rounded-xl border text-[11px] font-bold font-serif hover:opacity-85 transition cursor-pointer"
            >
              {topic.label[language] || topic.label.hi}
 </button>
          ))}
 </div>

        {/* Direct Saheb Assistant (साहेब सहायक) Launcher inside Slot #23 */}
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              window.dispatchEvent(new CustomEvent('sahebworld_open_saheb_assistant'));
            }}
            style={{
              backgroundColor: theme.buttonPrimaryBg,
              color: theme.buttonPrimaryText,
              borderColor: theme.accentGold,
            }}
            className="px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-black font-serif flex items-center gap-2 shadow-sm hover:opacity-95 active:scale-95 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {language === 'pb'
                ? 'ਸਾਹੇਬ ਸਹਾਇਕ ਖੋਲ੍ਹੋ (100% ਆਫ਼ਲਾਈਨ ਸਵਾਧਿਆਏ)'
                : language === 'en'
                ? 'Open Saheb Assistant (Offline Swadhyay)'
                : 'साहेब सहायक खोलें (ऑफ़लाइन स्वाध्याय सहायक)'}
            </span>
          </button>
        </div>
 </div>

      {/* Category Filter */}
 <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: { hi: 'सभी प्रश्न', pb: 'ਸਾਰੇ ਪ੍ਰਸ਼ਨ', en: 'All Questions' } },
            { id: 'tattva', label: { hi: 'तत्त्वज्ञान व सतगुरु', pb: 'ਤੱਤ-ਗਿਆਨ ਤੇ ਸਤਗੁਰੂ', en: 'Essence & Satguru' } },
            { id: 'sadhana', label: { hi: 'मन व साधना', pb: 'ਮਨ ਤੇ ਸਾਧਨਾ', en: 'Mind & Sadhana' } },
            { id: 'maryada', label: { hi: 'अहिंसा व मर्यादा', pb: 'ਅਹਿੰਸਾ ਤੇ ਮਰਿਆਦਾ', en: 'Ethics & Purity' } },
            { id: 'chouka', label: { hi: 'चौका-आरती विधि', pb: 'ਚੌਕਾ-ਆਰਤੀ ਵਿਧੀ', en: 'Chouka Vidhi' } },
          ] as const
        ).map((cat) => {
          const active = selectedCategory === cat.id;
          return (
 <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                backgroundColor: active ? theme.buttonPrimaryBg : theme.cardBg,
                borderColor: active ? theme.buttonPrimaryBg : theme.cardBorder,
                color: active ? theme.buttonPrimaryText : theme.textPrimary,
              }}
              className="px-3.5 py-1.5 rounded-xl border text-xs font-bold font-serif cursor-pointer transition"
            >
              {cat.label[language] || cat.label.hi}
 </button>
          );
        })}
 </div>

      {/* Offline Scripture Vault Instant Guidance when searching */}
      {vaultResults && vaultResults.guidanceSummary && (
 <div
          style={{
            backgroundColor: isDarkMode ? 'rgba(217,119,6,0.12)' : '#FFFBEB',
            borderColor: theme.accentGold,
            color: theme.textPrimary,
          }}
          className="rounded-2xl border p-4 space-y-2"
        >
 <div className="flex items-center gap-2 text-xs font-black font-serif" style={{ color: theme.sacredMaroon }}>
 <Sparkles className="w-4 h-4 text-amber-600" />
 <span>
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਵਾਣੀ ਅਨੁਸਾਰ ਸਮਾਧਾਨ:'
                : language === 'en'
                ? 'Guidance from Satguru Vani:'
                : 'सतगुरु वाणी अनुसार समाधान:'}
 </span>
 </div>
 <p className="text-xs sm:text-sm font-serif leading-relaxed">{vaultResults.guidanceSummary}</p>
          {vaultResults.sakhis.slice(0, 2).map((hit) => (
 <div
              key={hit.sakhi.id}
              style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
              className="p-3 rounded-xl border text-xs font-serif space-y-1"
            >
 <p className="font-bold" style={{ color: theme.sacredMaroon }}>
                {hit.sakhi.text[language] || hit.sakhi.text.hi}
 </p>
 <p className="opacity-85">{hit.sakhi.bhavarth[language] || hit.sakhi.bhavarth.hi}</p>
 </div>
          ))}
 </div>
      )}

      {/* Q&A Accordion List */}
 <div className="space-y-3">
        {filteredQa.map((item, idx) => {
          const isOpen = expandedId === item.id;
          const qText = item.question[language] || item.question.hi;
          const aText = item.answer[language] || item.answer.hi;
          const vText = item.vachan?.[language] || item.vachan?.hi;
          const isSpeaking = speakingId === item.id;

          return (
 <div
              key={item.id}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: isOpen ? theme.accentGold : theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="rounded-2xl border-2 overflow-hidden shadow-xs transition"
            >
 <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : item.id)}
                className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-3 cursor-pointer"
              >
 <div className="flex items-start gap-2.5 min-w-0">
 <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
 <div className="space-y-1 min-w-0">
 <div className="flex items-center gap-2 flex-wrap">
 <span className="text-[11px] font-mono opacity-65">#{idx + 1}</span>
                      {item.isInjected && (
 <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
                          {language === 'en' ? 'Added' : 'नई प्रविष्टि'}
 </span>
                      )}
 </div>
 <h3 style={{ color: theme.sacredMaroon }} className="text-sm sm:text-base font-black font-serif leading-snug">
                      {qText}
 </h3>
 </div>
 </div>
                {isOpen ? <ChevronUp className="w-5 h-5 shrink-0 opacity-70" /> : <ChevronDown className="w-5 h-5 shrink-0 opacity-70" />}
 </button>

              {isOpen && (
 <div className="px-4 sm:px-5 pb-5 pt-1 border-t space-y-3" style={{ borderColor: theme.cardBorder }}>
 <p className="text-xs sm:text-sm font-serif leading-relaxed pt-2">{aText}</p>

                  {vText && (
 <div
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(217,119,6,0.08)' : '#FFFDF5',
                        borderColor: theme.accentGold,
                      }}
                      className="p-3.5 rounded-xl border text-center space-y-1"
                    >
 <span className="text-[10px] font-bold font-serif uppercase tracking-wider text-amber-700 dark:text-amber-300 block">
                        {language === 'pb' ? '✦ ਸਤਗੁਰੂ ਬਚਨ ✦' : language === 'en' ? '✦ Satguru Vachan ✦' : '✦ सतगुरु वचन ✦'}
 </span>
 <p style={{ color: theme.sacredMaroon }} className="text-sm sm:text-base font-bold font-serif whitespace-pre-line">
                        {vText}
 </p>
 </div>
                  )}

 <div className="flex justify-end">
 <button
                      type="button"
                      onClick={() => handleToggleRecite(item.id, `${qText}\n\n${aText}${vText ? `\n\n${vText}` : ''}`)}
                      style={{
                        backgroundColor: isSpeaking ? theme.buttonPrimaryBg : theme.stepActiveBg,
                        borderColor: theme.accentGold,
                        color: isSpeaking ? theme.buttonPrimaryText : theme.sacredMaroon,
                      }}
                      className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
 <span>{isSpeaking ? (language === 'en' ? 'Stop' : 'रोकें') : (language === 'en' ? 'Listen Answer' : 'समाधान सुनें')}</span>
 </button>
 </div>
 </div>
              )}
 </div>
          );
        })}

        {filteredQa.length === 0 && (
 <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
            className="p-6 rounded-2xl border text-center text-xs sm:text-sm font-serif opacity-80"
          >
            {language === 'pb'
              ? 'ਇਸ ਖੋਜ ਨਾਲ ਮਿਲਦਾ ਕੋਈ ਪ੍ਰਸ਼ਨ ਨਹੀਂ ਮਿਲਿਆ।'
              : language === 'en'
              ? 'No matching Q&A found.'
              : 'इस खोज से संबंधित कोई शंका-समाधान नहीं मिला।'}
 </div>
        )}
 </div>
 </div>
  );
};
