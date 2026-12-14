import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Droplets,
  Compass,
  Radio,
  BookOpen,
  ChevronRight,
  Sun,
} from 'lucide-react';
import { Language, AppView } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { UnifiedDohaCard } from './UnifiedDohaCard';
import { loadMasterGranthChapter } from '../data/granths/masterGranthIndex';
import { GranthVerse } from '../data/granths/granthTypes';
import {
  SAHEB_SLOT_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  getSlotDeletedIds,
} from '../utils/sahebDataStore';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
} from '../services/adminSlotInjectorStore';

interface MoolSiddhantModuleProps {
  language: Language;
  onClose: () => void;
  onNavigateView?: (view: AppView) => void;
  onSelectLanguage?: (lang: Language) => void;
}

interface MoolDohaSourceRef {
  id: number;
  slotNumber: 2;
  angId: string;
  verseId: string;
  angTitle: {
    hi: string;
    pb: string;
    en: string;
  };
}

interface ResolvedMoolDohaItem {
  id: number;
  sourceRef: MoolDohaSourceRef;
  doha: {
    hi: string;
    pb: string;
    en: string;
  };
  meaning: {
    hi: string;
    pb: string;
    en: string;
  };
  source: {
    hi: string;
    pb: string;
    en: string;
  };
}

// 9 Canonical Supporting Dohas referenced cleanly from Slot #2 (कबीर साखी संग्रह)
const SLOT_2_MOOL_DOHA_REFS: MoolDohaSourceRef[] = [
  {
    id: 1,
    slotNumber: 2,
    angId: 'ang-1',
    verseId: 'ang-1-v26',
    angTitle: { hi: 'गुरुदेव को अंग', pb: 'ਗੁਰੂਦੇਵ ਕੋ ਅੰਗ', en: 'Gurudev Ko Ang' },
  },
  {
    id: 2,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v31',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 3,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v23',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 4,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v25',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 5,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v1',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 6,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v34',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 7,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v41',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 8,
    slotNumber: 2,
    angId: 'ang-13',
    verseId: 'ang-13-v73',
    angTitle: { hi: 'सुमिरण को अंग', pb: 'ਸੁਮਿਰਣ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang' },
  },
  {
    id: 9,
    slotNumber: 2,
    angId: 'ang-17',
    verseId: 'shabd-1',
    angTitle: { hi: 'शब्द को अंग', pb: 'ਸ਼ਬਦ ਕੋ ਅੰਗ', en: 'Shabd Ko Ang' },
  },
];

export const MoolSiddhantModule: React.FC<MoolSiddhantModuleProps> = ({
  language,
  onNavigateView,
}) => {
  const { isDarkMode } = useAppTheme();
  const [activeLang, setActiveLang] = useState<Language>(language);
  const [isWatered, setIsWatered] = useState(false);
  const [resolvedDohas, setResolvedDohas] = useState<ResolvedMoolDohaItem[]>([]);
  const [isLoadingDohas, setIsLoadingDohas] = useState(true);

  useEffect(() => {
    setActiveLang(language);
  }, [language]);

  // Resolve the 9 supporting dohas dynamically from Slot #2 (sakhi-sangrah)
  useEffect(() => {
    let isCancelled = false;

    const loadSlot2Refs = async () => {
      try {
        const deletedIds = new Set(getSlotDeletedIds(2).map((id) => String(id)));
        const uniqueAngIds = Array.from(new Set(SLOT_2_MOOL_DOHA_REFS.map((r) => r.angId)));
        const chapters = await Promise.all(
          uniqueAngIds.map((angId) => loadMasterGranthChapter('sakhi-sangrah', angId))
        );
        const chapterMap = new Map<string, GranthVerse[]>();
        uniqueAngIds.forEach((angId, idx) => {
          chapterMap.set(angId, chapters[idx]?.verses || []);
        });

        const nextResolved: ResolvedMoolDohaItem[] = [];
        for (const ref of SLOT_2_MOOL_DOHA_REFS) {
          if (deletedIds.has(ref.verseId)) continue;
          const verses = chapterMap.get(ref.angId) || [];
          const matchedVerse = verses.find((v) => String(v.id) === ref.verseId);
          if (!matchedVerse) continue;

          const hiText = (matchedVerse.lines?.hi || []).join('\n').trim();
          const pbText = (matchedVerse.lines?.pb || matchedVerse.lines?.hi || []).join('\n').trim();
          const enText = (matchedVerse.lines?.en || matchedVerse.lines?.hi || []).join('\n').trim();
          if (!hiText && !pbText && !enText) continue;

          const meaningHi =
            matchedVerse.bhavarth?.hi || matchedVerse.saralBhavarth?.hi || '';
          const meaningPb =
            matchedVerse.bhavarth?.pb || matchedVerse.saralBhavarth?.pb || meaningHi;
          const meaningEn =
            matchedVerse.bhavarth?.en || matchedVerse.saralBhavarth?.en || meaningHi;

          nextResolved.push({
            id: ref.id,
            sourceRef: ref,
            doha: {
              hi: hiText || pbText || enText,
              pb: pbText || hiText || enText,
              en: enText || hiText || pbText,
            },
            meaning: {
              hi: meaningHi,
              pb: meaningPb,
              en: meaningEn,
            },
            source: {
              hi: `Slot #2 · साखी संग्रह (${ref.angTitle.hi})`,
              pb: `Slot #2 · ਸਾਖੀ ਸੰਗ੍ਰਹਿ (${ref.angTitle.pb})`,
              en: `Slot #2 · Sakhi Sangrah (${ref.angTitle.en})`,
            },
          });
        }

        if (!isCancelled) {
          setResolvedDohas(nextResolved);
          setIsLoadingDohas(false);
        }
      } catch (err) {
        console.warn('Unable to resolve Slot #2 Mool Siddhant refs:', err);
        if (!isCancelled) {
          setResolvedDohas([]);
          setIsLoadingDohas(false);
        }
      }
    };

    loadSlot2Refs();

    const handleRefresh = () => {
      loadSlot2Refs();
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
        e.key === SAHEB_LOCAL_STORAGE_KEY ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
        loadSlot2Refs();
      }
    };

    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleRefresh);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleRefresh);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleRefresh);
    window.addEventListener('storage', handleStorage);

    return () => {
      isCancelled = true;
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleRefresh);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleRefresh);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleRefresh);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Web Audio offline divine chime when watering the root
  const playSacredWaterChime = () => {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 987.77, 1046.5];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.3);
      });
    } catch {}
  };

  const handleToggleWater = () => {
    sacredHaptics.mediumTap();
    playSacredWaterChime();
    setIsWatered((prev) => !prev);
  };

  // Brief 4-Yuga Summary Data (Full lineage resides in Slot #40)
  const yugasSummary = [
    {
      yuga: {
        hi: 'सत्ययुग · सत्सुकृत',
        pb: 'ਸਤਿਯੁਗ · ਸਤਸੁਕ੍ਰਿਤ',
        en: 'Satyuga · Satsukrit',
      },
      essence: {
        hi: 'सृष्टि के आदि में सत्यपुरुष एवं एक सत्यनाम की पहचान कराई।',
        pb: 'ਸ੍ਰਿਸ਼ਟੀ ਦੇ ਆਦਿ ਵਿੱਚ ਸਤਿਪੁਰੁਸ਼ ਤੇ ਇੱਕ ਸਤਯਨਾਮ ਦੀ ਪਛਾਣ ਕਰਵਾਈ।',
        en: 'Revealed Satpurush and the One Satyanaam at creation’s dawn.',
      },
      badge: { hi: 'युग १', pb: 'ਯੁਗ ੧', en: 'Yuga 1' },
    },
    {
      yuga: {
        hi: 'त्रेतायुग · मुनिन्द्र',
        pb: 'ਤ੍ਰੇਤਾਯੁਗ · ਮੁਨਿੰਦ੍ਰ',
        en: 'Tretayuga · Munindra',
      },
      essence: {
        hi: 'कर्मकांड से ऊपर उठकर केवल सत्यनाम सुमिरन का मार्ग दिखाया।',
        pb: 'ਕਰਮਕਾਂਡ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਕੇਵਲ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦਾ ਮਾਰਗ ਦਿਖਾਇਆ।',
        en: 'Rose above outward ritualism to teach pure Satyanaam remembrance.',
      },
      badge: { hi: 'युग २', pb: 'ਯੁਗ ੨', en: 'Yuga 2' },
    },
    {
      yuga: {
        hi: 'द्वापरयुग · करुणामय',
        pb: 'ਦ੍ਵਾਪਰਯੁਗ · ਕਰੁਣਾਮਯ',
        en: 'Dwaparyuga · Karunamay',
      },
      essence: {
        hi: 'अनेक भटकावों से छुड़ाकर एक पूर्ण परमात्मा की शरणागति दी।',
        pb: 'ਅਨੇਕ ਭਟਕਾਵਾਂ ਤੋਂ ਛੁਡਾ ਕੇ ਇੱਕ ਪੂਰਨ ਪਰਮਾਤਮਾ ਦੀ ਸ਼ਰਣ ਵਿੱਚ ਜੋੜਿਆ।',
        en: 'Freed seekers from doubt and anchored them in One Refuge.',
      },
      badge: { hi: 'युग ३', pb: 'ਯੁਗ ੩', en: 'Yuga 3' },
    },
    {
      yuga: {
        hi: 'कलियुग · सतगुरु कबीर साहेब',
        pb: 'ਕਲਿਯੁਗ · ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ',
        en: 'Kaliyuga · Satguru Kabir Saheb',
      },
      essence: {
        hi: 'काशी में साक्षात प्रकट होकर सत्यनाम व अमरलोक का परम सार दिया।',
        pb: 'ਕਾਸ਼ੀ ਵਿੱਚ ਪ੍ਰਗਟ ਹੋ ਕੇ ਸਤਯਨਾਮ ਤੇ ਅਮਰਲੋਕ ਦਾ ਪਰਮ ਸਾਰ ਦਿੱਤਾ।',
        en: 'Manifested in Kashi to bestow the ultimate Satyanaam and Amar Lok.',
      },
      badge: { hi: 'युग ४', pb: 'ਯੁਗ ੪', en: 'Yuga 4' },
    },
  ];

  return (
    <div className="w-full space-y-7">
        
        {/* ========================================================================= */}
        {/* SECTION A — TOP CORE MOTTO CARD (Verbatim Title & Doha)                   */}
        {/* ========================================================================= */}
        <section 
          style={{
            backgroundColor: isDarkMode ? '#241A14' : '#FFFDF9',
            borderColor: '#D97706',
          }}
          className="rounded-3xl border-2 p-5 sm:p-7 shadow-lg relative overflow-hidden text-center"
        >
          {/* Subtle Golden Background Glow */}
          <div className="absolute -top-12 -left-12 w-40 h-40 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[#D97706] text-xs font-serif font-black uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {activeLang === 'pb'
                ? '॥ ਸਤਯਨਾਮ ਪਰਮ ਮੂਲ ॥'
                : activeLang === 'en'
                ? '|| SATYANAAM · THE ETERNAL ROOT ||'
                : '॥ सत्यनाम परम मूल ॥'}
            </span>
          </div>

          <h2 
            style={{ color: '#6B1D1D' }} 
            className="text-xl sm:text-2xl md:text-3xl font-serif font-black dark:text-amber-300 leading-snug tracking-tight max-w-2xl mx-auto"
          >
            {activeLang === 'pb' && (
              <>ਸਤਯਨਾਮ ਨੂੰ ਸਾਧ ਲੈ, ਸਭ ਕੁਝ ਸਧਦਾ ਜਾਇ।<br />ਕਹੈਂ ਕਬੀਰ ਇਸ ਮੂਲ ਬਿਨ, ਸਾਰਾ ਜੀਵਨ ਜਾਇ॥</>
            )}
            {activeLang === 'en' && (
              <>Master the One Satyanaam, and everything in life falls into place;<br />Satguru Kabir Saheb proclaims, without this One Root, the entire life goes in vain.</>
            )}
            {activeLang === 'hi' && (
              <>सत्यनाम को साध ले, सब कुछ सधता जाय।<br />कहैं कबीर इस मूल बिन, सारा जीवन जाय॥</>
            )}
          </h2>

          <p className="text-xs sm:text-sm font-serif mt-3 text-stone-600 dark:text-stone-300 max-w-xl mx-auto leading-relaxed">
            {activeLang === 'pb'
              ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਅਟੱਲ ਰੂਹਾਨੀ ਸਿਧਾਂਤ: ਮੂਲ ਰੂਪੀ ਸਤਯਨਾਮ ਨੂੰ ਸਿੰਜਣ ਨਾਲ ਜੀਵਨ ਦੇ ਸਾਰੇ ਫਲ-ਫੁੱਲ ਸਹਿਜੇ ਹੀ ਖਿੜ ਉੱਠਦੇ ਹਨ।'
              : activeLang === 'en'
              ? 'The eternal core principle of Satguru Kabir Saheb: Nourishing the Root (Satyanaam) naturally causes every branch of peace, joy, and liberation to flourish.'
              : 'सतगुरु कबीर साहेब का अटल आध्यात्मिक सिद्धांत: मूल रूपी सत्यनाम को सींचने से जीवन के समस्त फल-फूल (भक्ति, सुख, मुक्ति, शांति) स्वतः खिल उठते हैं।'}
          </p>
        </section>

        {/* ========================================================================= */}
        {/* SECTION B — INTERACTIVE INVERTED TREE (ऊर्ध्व मूल वृक्ष)                    */}
        {/* ========================================================================= */}
        <section 
          style={{
            backgroundColor: isDarkMode ? '#221812' : '#FFFDF9',
            borderColor: '#D97706',
          }}
          className="rounded-3xl border-2 p-5 sm:p-7 shadow-lg space-y-4"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-amber-500/20 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg">🌳</span>
                <h3 
                  style={{ color: '#6B1D1D' }} 
                  className="font-serif font-black text-lg sm:text-xl dark:text-amber-300"
                >
                  {activeLang === 'pb' ? 'ਊਰਧਵ ਮੂਲ ਰੁੱਖ (ਅਲੌਕਿਕ ਦਰਸ਼ਨ)' : activeLang === 'en' ? 'The Inverted Cosmic Tree (Urdhva Moola)' : 'ऊर्ध्व मूल वृक्ष (अलौकिक दर्शन)'}
                </h3>
              </div>
              <p className="text-xs font-serif text-stone-600 dark:text-stone-400 mt-0.5">
                {activeLang === 'pb'
                  ? 'ਜੜ੍ਹਾਂ ਉੱਪਰ (ਸਤਯਨਾਮ ਮੂਲ) ਅਤੇ ਸ਼ਾਖਾਵਾਂ ਹੇਠਾਂ (ਸੰਸਾਰ ਵਿਸਤਾਰ)'
                  : activeLang === 'en'
                  ? 'Roots at the supreme top (Satyanaam), branches extending downward into life'
                  : 'जड़ें ऊपर (सत्यनाम मूल) और शाखाएँ नीचे (संसार विस्तार)'}
              </p>
            </div>

            {/* Interactive Water the Root Button */}
            <button
              type="button"
              onClick={handleToggleWater}
              className={`px-4 py-2.5 rounded-2xl font-serif font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-md active:scale-95 border ${
                isWatered
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white border-emerald-400/50 shadow-emerald-600/30 ring-2 ring-emerald-400/30'
                  : 'bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-amber-50 border-amber-400/40 hover:scale-105'
              }`}
            >
              <Droplets className={`w-4 h-4 ${isWatered ? 'animate-bounce text-emerald-200' : 'text-amber-300'}`} />
              <span>
                {isWatered 
                  ? (activeLang === 'pb' ? 'ਮੂਲ ਸਿੰਜਿਆ ਗਿਆ (ਪਾਵਨ ਪ੍ਰਕਾਸ਼)' : activeLang === 'en' ? 'Root Watered (Divine Glow)' : 'मूल सिंचित है (पावन प्रकाश)')
                  : (activeLang === 'pb' ? 'ਮੂਲ (ਸਤਯਨਾਮ) ਨੂੰ ਸਿੰਜੋ' : activeLang === 'en' ? 'Water the Root (Satyanaam)' : 'मूल (सत्यनाम) को सींचें')}
              </span>
            </button>
          </div>

          {/* SVG Inverted Tree Canvas: Warm High-Contrast Cream Container (#FDF8EE) */}
          <div
            style={{
              backgroundColor: isDarkMode ? '#1D1510' : '#FDF8EE',
              borderColor: '#D97706',
            }}
            className="rounded-2xl border p-3 sm:p-5 flex flex-col items-center justify-center shadow-inner relative overflow-hidden"
          >
            {/* Soft ambient luminous white-gold radiance behind top roots */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[92%] h-36 pointer-events-none transition-opacity duration-700"
              style={{
                background: isDarkMode
                  ? 'radial-gradient(ellipse at top center, rgba(255,255,255,0.28) 0%, rgba(251,191,36,0.18) 45%, transparent 75%)'
                  : 'radial-gradient(ellipse at top center, rgba(255,255,255,0.92) 0%, rgba(253,224,71,0.34) 48%, transparent 78%)',
                opacity: isWatered ? 1 : 0.85,
              }}
            />

             <div className="relative w-full flex justify-center py-2">
               {/* Soft ambient luminous white-gold radiance behind image when watered */}
               <div
                 className="absolute inset-0 pointer-events-none transition-opacity duration-700 rounded-xl"
                 style={{
                   background: isDarkMode
                     ? 'radial-gradient(circle at center, rgba(251,191,36,0.25) 0%, transparent 70%)'
                     : 'radial-gradient(circle at center, rgba(253,224,71,0.45) 0%, transparent 75%)',
                   opacity: isWatered ? 1 : 0.4,
                 }}
               />
               <img
                 src="https://res.cloudinary.com/h2q54ogt/image/upload/v1797233562/Ulta_variksh.jpg"
                 alt={activeLang === 'pb' ? 'ਊਰਧਵ ਮੂਲ ਰੁੱਖ — ਸਤਯਨਾਮ ਮੂਲ' : activeLang === 'en' ? 'The Inverted Cosmic Tree (Urdhva Moola)' : 'ऊर्ध्व मूल वृक्ष — सत्यनाम मूल'}
                 className={`w-full max-w-2xl mx-auto h-auto max-h-[480px] object-contain rounded-xl block relative z-10 transition-all duration-700 ${
                   isWatered
                     ? 'drop-shadow-[0_0_30px_rgba(253,224,71,0.92)] scale-[1.015] ring-2 ring-amber-400/60'
                     : 'drop-shadow-md'
                 }`}
               />
             </div>

            {/* High-Contrast Cream Philosophy Footer Box (Zero dark-on-dark bug) */}
            <div
              style={{
                backgroundColor: isDarkMode ? '#261B14' : '#FDF8EE',
                borderColor: '#D97706',
              }}
              className="mt-4 p-5 rounded-2xl border text-center max-w-2xl space-y-3 shadow-sm"
            >
              {isWatered && (
                <div className="p-2.5 rounded-xl bg-emerald-600/15 border border-emerald-500/35 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-serif font-black animate-pulse">
                  ✨ {activeLang === 'pb' ? 'ਇੱਕ ਸਤਯਨਾਮ ਨੂੰ ਸਾਧਣ ਨਾਲ ਭਗਤੀ, ਸੁੱਖ, ਮੁਕਤੀ ਅਤੇ ਸ਼ਾਂਤੀ ਆਪਣੇ ਆਪ ਪ੍ਰਾਪਤ ਹੁੰਦੇ ਹਨ।' : activeLang === 'en' ? 'By mastering the One Satyanaam, devotion, happiness, liberation, and peace are effortlessly attained.' : 'एक सत्यनाम को साधने से भक्ति, सुख, मुक्ति और शांति स्वतः प्राप्त होते हैं।'}
                </div>
              )}
              
              <div className="space-y-2">
                <h4
                  style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                  className="font-serif font-black text-sm sm:text-base"
                >
                  {activeLang === 'pb' ? '✦ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਮੂਲ-ਦਰਸ਼ਨ (ਕਬੀਰ ਸਾਗਰ) ✦' : activeLang === 'en' ? '✦ Satguru Kabir Saheb\'s Core Philosophy (Kabir Sagar) ✦' : '✦ सतगुरु कबीर साहेब का मूल-दर्शन (कबीर सागर) ✦'}
                </h4>
                <p
                  style={{ color: isDarkMode ? '#FEF3C7' : '#451A03' }}
                  className="font-serif font-bold text-xs sm:text-sm whitespace-pre-line leading-relaxed"
                >
                  {activeLang === 'pb'
                    ? 'ਮੂਲ ਗਹੇ ਤੇ ਸਬ ਗਹੇ, ਡਾਰ ਗਹੇ ਤੇ ਜਾਇ।\nਕਹ ਕਬੀਰ ਤੇ ਨਰ ਭਏ, ਜੋ ਰਹੇ ਮੂਲ ਲਪਟਾਇ॥'
                    : activeLang === 'en'
                    ? 'Mool gahe te sab gahe, daar gahe te jaay.\nKah Kabir te nar bhaye, jo rahe mool laptaay.'
                    : 'मूल गहे ते सब गहे, डार गहे ते जाय।\nकह कबीर ते नर भये, जो रहे मूल लपटाय॥'}
                </p>
                <p
                  style={{ color: isDarkMode ? '#E7E5E4' : '#3F2312', borderColor: 'rgba(217, 119, 6, 0.28)' }}
                  className="text-xs sm:text-[13px] font-serif leading-relaxed pt-2 border-t"
                >
                  {activeLang === 'pb'
                    ? 'ਇਸ ਸ੍ਰਿਸ਼ਟੀ ਰੂਪੀ ਉਲਟੇ ਰੁੱਖ ਦੀਆਂ ਜੜ੍ਹਾਂ ਉੱਪਰ ਪਰਮ ਤੱਤ \'ਸਤਯਨਾਮ\' (ਮੂਲ) ਵਿੱਚ ਸਥਿਤ ਹਨ। ਕੇਵਲ ਇੱਕ ਸਤਯਨਾਮ ਰੂਪੀ ਜੜ੍ਹ ਨੂੰ ਸਿੰਜਣ ਨਾਲ ਭਗਤੀ, ਸੁੱਖ, ਮੁਕਤੀ ਅਤੇ ਸ਼ਾਂਤੀ ਦੇ ਚਾਰੇ ਪਾਵਨ ਫਲ ਆਪਣੇ ਆਪ ਪ੍ਰਾਪਤ ਹੁੰਦੇ ਹਨ।'
                    : activeLang === 'en'
                    ? 'The roots of this inverted cosmic tree dwell above in the Supreme Truth \'Satyanaam\' (the Root). Nourishing this sole Root of Satyanaam naturally yields all four divine fruits: Devotion, Happiness, Liberation, and Peace.'
                    : 'इस सृष्टि रूपी उल्टे वृक्ष की जड़ें ऊपर परम तत्व \'सत्यनाम\' (मूल) में स्थित हैं। केवल एक सत्यनाम रूपी जड़ को सींचने से भक्ति, सुख, मुक्ति और शांति के चारों पावन फल स्वतः प्राप्त होते हैं।'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION C — BRIEF FOUR-YUGA SUMMARY + SLOT #40 LINK                       */}
        {/* ========================================================================= */}
        <section 
          style={{
            backgroundColor: isDarkMode ? '#221812' : '#FFFDF9',
            borderColor: '#D97706',
          }}
          className="rounded-3xl border-2 p-5 sm:p-7 shadow-lg space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-600" />
                <h3 
                  style={{ color: '#6B1D1D' }} 
                  className="font-serif font-black text-lg sm:text-xl dark:text-amber-300"
                >
                  {activeLang === 'pb' ? 'ਚਾਰਾਂ ਯੁਗਾਂ ਦਾ ਸੰਖੇਪ ਸਾਰ' : activeLang === 'en' ? 'Brief Four-Yuga Summary' : 'चारों युगों का संक्षिप्त सार'}
                </h3>
              </div>
              <p className="text-xs font-serif text-stone-600 dark:text-stone-400 mt-0.5">
                {activeLang === 'pb'
                  ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਾਰੇ ਯੁਗਾਂ ਦੇ ਪਾਵਨ ਨਾਮ ਤੇ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਸਾਰ'
                  : activeLang === 'en'
                  ? 'Concise summary of Satguru Kabir Saheb’s manifestations across the four Yugas'
                  : 'सतगुरु कबीर साहेब के चारों युगों के पावन नाम एवं एक सत्यनाम का संक्षिप्त सार'}
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 self-start sm:self-center">
              {activeLang === 'pb' ? '੪ ਯੁਗ' : activeLang === 'en' ? '4 Yugas' : '४ युग'}
            </span>
          </div>

          {/* Concise 4-Yuga Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {yugasSummary.map((yugaItem, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: isDarkMode ? '#1B130E' : '#FAF4E8',
                  borderColor: 'rgba(217, 119, 6, 0.35)',
                }}
                className="p-3.5 rounded-2xl border space-y-1.5"
              >
                <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#6B1D1D] text-amber-50">
                  {yugaItem.badge[activeLang] || yugaItem.badge.hi}
                </span>
                <h4
                  style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                  className="font-serif font-black text-xs sm:text-sm leading-snug"
                >
                  {yugaItem.yuga[activeLang] || yugaItem.yuga.hi}
                </h4>
                <p className="text-[11px] sm:text-xs font-serif leading-relaxed text-stone-700 dark:text-stone-300">
                  {yugaItem.essence[activeLang] || yugaItem.essence.hi}
                </p>
              </div>
            ))}
          </div>

          {onNavigateView && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.mediumTap();
                  onNavigateView('acharya-parampara');
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs sm:text-sm font-serif font-black text-[#6B1D1D] dark:text-amber-300 inline-flex items-center gap-2 transition cursor-pointer active:scale-95"
              >
                <span>
                  {activeLang === 'pb'
                    ? 'Slot #40 · ਪੂਰਾ ਵੰਸ਼ ਵੇਰਵਾ (ਆਚਾਰਯ ਪਰੰਪਰਾ ਤੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਮਹਿਮਾ) ਖੋਲ੍ਹੋ'
                    : activeLang === 'en'
                    ? 'Open Slot #40 · Full Acharya Parampara & Vansh Bayalis Lineage'
                    : 'Slot #40 · पूरा वंश विवरण (आचार्य परंपरा व वंश बयालीस महिमा) खोलें'}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </section>

        {/* ========================================================================= */}
        {/* SECTION D — SLOT #2 CANONICAL VANI REFERENCES                             */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-600" />
                <h3 
                  style={{ color: '#6B1D1D' }} 
                  className="font-serif font-black text-lg sm:text-xl dark:text-amber-300"
                >
                  {activeLang === 'pb' ? 'ਪ੍ਰਮਾਣਿਕ ਬਾਣੀ ਸੰਦਰਭ (Slot #2)' : activeLang === 'en' ? 'Canonical Vani References (Slot #2)' : 'प्रमाणिक वाणी संदर्भ (Slot #2)'}
                </h3>
              </div>
              <p className="text-xs font-serif text-stone-600 dark:text-stone-400 mt-0.5">
                {activeLang === 'pb'
                  ? 'Slot #2 (ਕਬੀਰ ਸਾਖੀ ਸੰਗ੍ਰਹਿ) ਤੋਂ ਸਿੱਧੇ ਜੁੜੇ ਅਟੱਲ ਦੋਹੇ ਤੇ ਭਾਵਾਰਥ'
                  : activeLang === 'en'
                  ? 'Canonical Sakhi verses resolved live from Slot #2 (Kabir Sakhi Sangrah)'
                  : 'Slot #2 (कबीर साखी संग्रह) से सीधे जुड़े अटल दोहे एवं भावार्थ'}
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-lg border border-amber-500/20 tabular-nums">
              {activeLang === 'pb'
                ? `${resolvedDohas.length} ਦੋਹੇ`
                : activeLang === 'en'
                ? `${resolvedDohas.length} Verses`
                : `${resolvedDohas.length} दोहे`}
            </span>
          </div>

          {isLoadingDohas ? (
            <div className="p-6 rounded-2xl border border-amber-500/25 bg-amber-500/5 text-center text-xs sm:text-sm font-serif text-stone-600 dark:text-stone-300">
              {activeLang === 'pb'
                ? 'Slot #2 ਤੋਂ ਪਾਵਨ ਸਾਖੀਆਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ...'
                : activeLang === 'en'
                ? 'Loading canonical verses from Slot #2...'
                : 'Slot #2 से पावन साखियाँ लोड हो रही हैं...'}
            </div>
          ) : resolvedDohas.length === 0 ? (
            <div className="p-6 rounded-2xl border border-amber-500/25 bg-amber-500/5 text-center text-xs sm:text-sm font-serif text-stone-600 dark:text-stone-300">
              {activeLang === 'pb'
                ? 'ਵਰਤਮਾਨ ਵਿੱਚ ਇਸ ਭਾਗ ਲਈ ਕੋਈ ਉਪਲਬਧ ਸਾਖੀ ਸੰਦਰਭ ਨਹੀਂ ਹੈ।'
                : activeLang === 'en'
                ? 'No active Sakhi references are currently available in Slot #2.'
                : 'वर्तमान में इस भाग के लिए कोई सक्रिय साखी संदर्भ उपलब्ध नहीं है।'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resolvedDohas.map((item, idx) => (
                <div key={item.sourceRef.verseId} className="space-y-2">
                  <UnifiedDohaCard
                    id={`mool-doha-${item.sourceRef.verseId}`}
                    verseNumber={idx + 1}
                    source={item.source[activeLang] || item.source.hi}
                    text={item.doha}
                    meaning={item.meaning[activeLang] || item.meaning.hi}
                    language={activeLang}
                    defaultExpandedMeaning={true}
                  />
                  {item.id === 4 && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          sacredHaptics.mediumTap();
                          if (onNavigateView) onNavigateView('satyanaam-panacea');
                        }}
                        className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-amber-50 font-serif font-black text-xs sm:text-sm shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer border border-amber-400/40 flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                        <span>
                          {activeLang === 'pb' ? 'ਦਿਵਯ ਪ੍ਰਕਾਸ਼ ਅਨੁਭਵ ਕਰੋ (ਸਰਬ ਰੋਗ ਨਿਵਾਰਕ ਔਸ਼ਧੀ)' : activeLang === 'en' ? 'Experience Divine White Light (Supreme Panacea)' : 'दिव्य प्रकाश अनुभव करें (सर्व रोग निवारक औषधि)'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ========================================================================= */}
        {/* SECTION E — BOTTOM QUICK ACTION BUTTONS (3 Modules)                       */}
        {/* ========================================================================= */}
        <section 
          style={{
            backgroundColor: isDarkMode ? '#221812' : '#FFFDF9',
            borderColor: '#D97706',
          }}
          className="rounded-3xl border-2 p-5 sm:p-6 shadow-lg space-y-4 text-center"
        >
          <div className="space-y-1">
            <h4 
              style={{ color: '#6B1D1D' }} 
              className="font-serif font-black text-base sm:text-lg dark:text-amber-300"
            >
              {activeLang === 'pb' ? 'ਪਾਵਨ ਸਾਧਨਾ ਤੇ ਅਮਰਲੋਕ ਮਾਰਗ' : activeLang === 'en' ? 'Sacred Sadhana & Amar Lok Pathways' : 'पावन साधना एवं अमरलोक मार्ग'}
            </h4>
            <p className="text-xs font-serif text-stone-600 dark:text-stone-400">
              {activeLang === 'pb'
                ? 'ਇੱਕ ਸਤਯਨਾਮ ਦੇ ਸੁਮਿਰਨ ਨਾਲ ਸਿੱਧੇ ਜੁੜੇ ਸਾਹੇਬ ਵਰਲਡ ਦੇ ਪਾਵਨ ਮਾਡਿਊਲ'
                : activeLang === 'en'
                ? 'Directly explore Saheb World modules connected to the One Satyanaam'
                : 'एक सत्यनाम के सुमिरन से सीधे जुड़े साहेब वर्ल्ड के पावन मॉड्यूल्स'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Button 1: सत्यनाम पावन धुन सुनें */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.mediumTap();
                if (onNavigateView) onNavigateView('dhun');
              }}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-700 via-amber-800 to-amber-900 text-amber-50 font-serif font-black text-xs sm:text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer border border-amber-400/40 flex items-center justify-center gap-2 group"
            >
              <Radio className="w-4 h-4 text-amber-300 group-hover:animate-pulse" />
              <span>
                {activeLang === 'pb' ? 'ਸਤਯਨਾਮ ਪਾਵਨ ਧੁਨ ਸੁਣੋ' : activeLang === 'en' ? 'Listen Satyanaam Dhun' : 'सत्यनाम पावन धुन सुनें'}
              </span>
            </button>

            {/* Button 2: १०८ मनकों की जप माला */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.mediumTap();
                if (onNavigateView) onNavigateView('mantra-tracker');
              }}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-800 text-emerald-50 font-serif font-black text-xs sm:text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer border border-emerald-400/40 flex items-center justify-center gap-2 group"
            >
              <Compass className="w-4 h-4 text-emerald-300 group-hover:rotate-45 transition-transform" />
              <span>
                {activeLang === 'pb' ? '੧੦੮ ਮਣਕਿਆਂ ਦੀ ਜਪ ਮਾਲਾ' : activeLang === 'en' ? '108 Beads Jaap Mala' : '१०८ मनकों की जप माला'}
              </span>
            </button>

            {/* Button 3: सत्यनाम व अमरलोक बोध */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.mediumTap();
                if (onNavigateView) onNavigateView('satya-naam');
              }}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-800 to-indigo-900 text-purple-50 font-serif font-black text-xs sm:text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer border border-purple-400/40 flex items-center justify-center gap-2 group"
            >
              <Sparkles className="w-4 h-4 text-purple-300 group-hover:scale-110 transition-transform" />
              <span>
                {activeLang === 'pb' ? 'ਸਤਯਨਾਮ ਤੇ ਅਮਰਲੋਕ ਬੋਧ' : activeLang === 'en' ? 'Satyanaam & Amar Lok' : 'सत्यनाम व अमरलोक बोध'}
              </span>
            </button>
          </div>
        </section>

    </div>
  );
};
