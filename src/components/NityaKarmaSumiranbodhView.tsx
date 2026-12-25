import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  Copy,
  Flame,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';

interface NityaKarmaSumiranbodhViewProps {
  language: Language;
  onClose?: () => void;
  onOpenKabirSagar?: () => void;
  onOpenJantri?: () => void;
}

interface SumiranStep {
  id: string;
  phase: Record<Language, string>;
  timeLabel: Record<Language, string>;
  icon: 'dawn' | 'midday' | 'evening' | 'night';
  vidhi: Record<Language, string[]>;
  vani: Record<Language, string>;
  bhavarth: Record<Language, string>;
}

const SUMIRANBODH_STEPS: SumiranStep[] = [
  {
    id: 'pratah-jagran',
    phase: {
      hi: '१. प्रातः जागरण एवं प्रथम सत्यनाम स्मरण',
      pb: '੧. ਪ੍ਰਭਾਤ ਜਾਗਰਣ ਅਤੇ ਪਹਿਲਾ ਸਤਯਨਾਮ ਸਿਮਰਨ',
      en: '1. Morning Awakening & First Satyanaam Remembrance',
    },
    timeLabel: { hi: 'प्रातःकाल (ब्रह्ममुहूर्त)', pb: 'ਪ੍ਰਭਾਤ ਵੇਲਾ', en: 'Dawn' },
    icon: 'dawn',
    vidhi: {
      hi: [
        'नेत्र खुलते ही मन में शांत भाव से "॥ सत्यनाम ॥ साहेब बंदगी साहेब" का स्मरण करें।',
        'आसन त्यागने से पूर्व सतगुरु कबीर साहेब के चरणों में दिनभर सत्य आचरण व करुणा की प्रार्थना करें।',
        'शौच-स्नान के उपरांत स्वच्छ स्थान पर बैठकर प्रातः नितनेम (स्लॉट #1) एवं सारशब्द सुमिरन करें।',
      ],
      pb: [
        'ਅੱਖਾਂ ਖੁੱਲ੍ਹਦੇ ਹੀ ਸ਼ਾਂਤ ਮਨ ਨਾਲ "॥ ਸਤਯਨਾਮ ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ" ਦਾ ਸਿਮਰਨ ਕਰੋ।',
        'ਉੱਠਣ ਤੋਂ ਪਹਿਲਾਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਸੱਚੇ ਆਚਰਣ ਤੇ ਦਇਆ ਦੀ ਅਰਦਾਸ ਕਰੋ।',
        'ਇਸ਼ਨਾਨ ਉਪਰੰਤ ਸਾਫ਼ ਸਥਾਨ ਉੱਤੇ ਬੈਠ ਕੇ ਪ੍ਰਭਾਤ ਨਿਤਨੇਮ (ਸਲੋਟ #1) ਤੇ ਸਾਰਸ਼ਬਦ ਸਿਮਰਨ ਕਰੋ।',
      ],
      en: [
        'Upon waking, gently remember "॥ Satyanaam ॥ Saheb Bandagi Saheb" in quiet stillness.',
        'Before rising, pray at Satguru Kabir Saheb’s feet for truthful conduct and compassion throughout the day.',
        'After bathing, sit in a clean place for morning Nitnem (Slot #1) and quiet Satyanaam remembrance.',
      ],
    },
    vani: {
      hi: 'उठ जाग मुसाफिर भोर भई, अब रैन कहाँ जो सोवत है।\nसाँस-साँस सुमिरन करौ, सतगुरु मिलैं अछेह॥',
      pb: 'ਉੱਠ ਜਾਗ ਮੁਸਾਫ਼ਿਰ ਭੋਰ ਭਈ, ਹੁਣ ਰੈਣ ਕਿੱਥੇ ਜੋ ਸੋਵਤ ਹੈ।\nਸਾਹ-ਸਾਹ ਸਿਮਰਨ ਕਰੋ, ਸਤਗੁਰੂ ਮਿਲਣ ਅਛੇਹ॥',
      en: 'Awaken, traveler, dawn has come; the night of slumber is gone.\nRemember Satyanaam with every breath and realize Satguru grace.',
    },
    bhavarth: {
      hi: 'बोधसागर के अनुसार प्रातःकाल की शुद्ध चेतना में किया गया प्रथम सत्यनाम स्मरण पूरे दिन की बुद्धि, वाणी और कर्म को सात्विक दिशा देता है।',
      pb: 'ਬੋਧਸਾਗਰ ਅਨੁਸਾਰ ਸਵੇਰ ਦੀ ਸ਼ੁੱਧ ਚੇਤਨਾ ਵਿੱਚ ਕੀਤਾ ਸਤਯਨਾਮ ਸਿਮਰਨ ਸਾਰੇ ਦਿਨ ਦੀ ਬੁੱਧੀ ਤੇ ਕਰਮ ਨੂੰ ਸਾਤਵਿਕ ਰੱਖਦਾ ਹੈ।',
      en: 'According to Bodhsagar, first remembrance of Satyanaam at dawn anchors thought, speech, and action in pure awareness all day.',
    },
  },
  {
    id: 'karm-sumiran',
    phase: {
      hi: '२. मध्याह्न कर्म-योग एवं अजपा सुमिरन',
      pb: '੨. ਮਧਿਆਹਨ ਕਰਮ-ਯੋਗ ਅਤੇ ਅਜਪਾ ਸਿਮਰਨ',
      en: '2. Midday Duty & Unbroken Ajapa Remembrance',
    },
    timeLabel: { hi: 'दिन एवं कार्यकाल', pb: 'ਦਿਨ ਦਾ ਸਮਾਂ', en: 'Midday' },
    icon: 'midday',
    vidhi: {
      hi: [
        'भोजन ग्रहण करने से पहले दो क्षण शांत होकर सत्यनाम अर्पण एवं जीव-दया के लिए धन्यवाद भाव रखें।',
        'आजीविका व परिवार के कार्यों में ईमानदारी, विनम्रता और क्रोध-रहित व्यवहार अपनाएं।',
        'हर श्वास के आने-जाने के साथ बिना जीभ हिलाए भीतर "सत्यनाम" सुमिरन जारी रखें।',
      ],
      pb: [
        'ਭੋਜਨ ਛਕਣ ਤੋਂ ਪਹਿਲਾਂ ਦੋ ਪਲ ਸ਼ਾਂਤ ਹੋ ਕੇ ਸਤਯਨਾਮ ਅਰਪਣ ਕਰੋ।',
        'ਆਪਣੇ ਕੰਮਕਾਜ ਵਿੱਚ ਇਮਾਨਦਾਰੀ, ਨਿਮਰਤਾ ਅਤੇ ਕ੍ਰੋਧ-ਰਹਿਤ ਸੁਭਾਅ ਰੱਖੋ।',
        'ਹਰ ਸੁਆਸ ਦੇ ਨਾਲ ਅੰਦਰੋਂ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਜਾਰੀ ਰੱਖੋ।',
      ],
      en: [
        'Before meals, pause for a calm moment of gratitude offering the nourishment to Satyanaam.',
        'Carry out work and family duties with honesty, gentleness, and freedom from anger.',
        'Maintain silent inward remembrance of Satyanaam with each breath.',
      ],
    },
    vani: {
      hi: 'करत-करत सब काम को, मुख सूँ सुमिरन होय।\nमन लागै सतगुरु चरण, बिरला साधै कोय॥',
      pb: 'ਕਰਦਿਆਂ-ਕਰਦਿਆਂ ਸਭ ਕੰਮਾਂ ਨੂੰ, ਅੰਦਰ ਸਿਮਰਨ ਹੋਇ।\nਮਨ ਲਾਗੈ ਸਤਗੁਰੂ ਚਰਨ, ਵਿਰਲਾ ਸਾਧੈ ਕੋਇ॥',
      en: 'While faithfully performing all worldly duties, let the inner mind remain steady at Satguru’s feet in Satyanaam.',
    },
    bhavarth: {
      hi: 'सच्चा सुमिरन कर्म से भागना नहीं, बल्कि कर्तव्य निभाते हुए मन की डोर सत्यनाम और सतगुरु से जोड़े रखना है।',
      pb: 'ਸੱਚਾ ਸਿਮਰਨ ਕਰਮ ਤੋਂ ਭੱਜਣਾ ਨਹੀਂ, ਸਗੋਂ ਫ਼ਰਜ਼ ਨਿਭਾਉਂਦੇ ਹੋਏ ਮਨ ਨੂੰ ਸਤਯਨਾਮ ਨਾਲ ਜੋੜੀ ਰੱਖਣਾ ਹੈ।',
      en: 'True Sumiran does not abandon duty; it unites active responsibility with serene inward remembrance of Satyanaam.',
    },
  },
  {
    id: 'sandhya-aarti',
    phase: {
      hi: '३. संध्या आरती एवं हृदय-शुद्धि चिंतन',
      pb: '੩. ਸੰਧਿਆ ਆਰਤੀ ਅਤੇ ਹਿਰਦੇ-ਸ਼ੁੱਧੀ ਚਿੰਤਨ',
      en: '3. Evening Sandhya & Heart Purification',
    },
    timeLabel: { hi: 'संध्याकाल (सूर्यास्त)', pb: 'ਸੰਧਿਆ ਵੇਲਾ', en: 'Evening' },
    icon: 'evening',
    vidhi: {
      hi: [
        'संध्या समय शांत दीपक के समक्ष बैठकर सायंकालीन आरती / सुमिरन पाठ करें।',
        'दिनभर हुई किसी भी कटु वाणी या भूल के लिए मन ही मन क्षमा भाव व आत्म-सुधार का संकल्प लें।',
        'परिवार के साथ दो साखियाँ पढ़कर शांतिपूर्ण सत्संग वातावरण बनाएं।',
      ],
      pb: [
        'ਸ਼ਾਮ ਵੇਲੇ ਸ਼ਾਂਤ ਦੀਵੇ ਅੱਗੇ ਬੈਠ ਕੇ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਸਿਮਰਨ ਪਾਠ ਕਰੋ।',
        'ਦਿਨ ਭਰ ਹੋਈ ਕਿਸੇ ਵੀ ਭੁੱਲ ਲਈ ਨਿਮਰਤਾ ਨਾਲ ਖਿਮਾ ਮੰਗੋ।',
        'ਪਰਿਵਾਰ ਨਾਲ ਦੋ ਸਾਖੀਆਂ ਪੜ੍ਹ ਕੇ ਸ਼ਾਂਤ ਸਤਿਸੰਗ ਮਾਹੌਲ ਬਣਾਓ।',
      ],
      en: [
        'At dusk, sit peacefully beside a steady lamp for evening Aarti and Sumiran.',
        'Reflect humbly on the day, forgiving others and resolving to mend any harsh speech or misstep.',
        'Share a couple of Sakhis with family to cultivate peaceful Satsang at home.',
      ],
    },
    vani: {
      hi: 'साँझ भई चित थिर करौ, त्यागौ जगत जंजाल।\nसतगुरु नाम प्रकाश में, मिटै सकल भ्रम जाल॥',
      pb: 'ਸਾਂਝ ਭਈ ਚਿੱਤ ਥਿਰ ਕਰੋ, ਤਿਆਗੋ ਜਗਤ ਜੰਜਾਲ।\nਸਤਗੁਰੂ ਨਾਮ ਪ੍ਰਕਾਸ਼ ਵਿੱਚ, ਮਿਟੈ ਸਕਲ ਭ੍ਰਮ ਜਾਲ॥',
      en: 'As evening arrives, steady the mind beyond worldly tangles; in Satguru’s light of Satyanaam, all illusion dissolves.',
    },
    bhavarth: {
      hi: 'संध्या का सुमिरन दिन की थकान और मानसिक उथल-पुथल को शांत कर मन को निर्मल और केंद्रित बनाता है।',
      pb: 'ਸੰਧਿਆ ਦਾ ਸਿਮਰਨ ਦਿਨ ਦੀ ਥਕਾਵਟ ਤੇ ਉਲਝਣਾਂ ਨੂੰ ਮਿਟਾ ਕੇ ਮਨ ਨੂੰ ਸ਼ਾਂਤ ਕਰਦਾ ਹੈ।',
      en: 'Evening remembrance clears the dust of daily stress and restores quiet focus to the heart.',
    },
  },
  {
    id: 'ratri-samarpan',
    phase: {
      hi: '४. रात्रि शयन एवं सतगुरु समर्पण विधि',
      pb: '੪. ਰਾਤਰੀ ਸ਼ਯਨ ਅਤੇ ਸਤਗੁਰੂ ਸਮਰਪਣ ਵਿਧੀ',
      en: '4. Nighttime Surrender & Restful Remembrance',
    },
    timeLabel: { hi: 'रात्रि शयन पूर्व', pb: 'ਰਾਤ ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ', en: 'Night' },
    icon: 'night',
    vidhi: {
      hi: [
        'सभी चिंताओं और कल की योजनाओं को छोड़कर शांत चित्त से बैठें।',
        '"हे बंदीछोड़ सतगुरु कबीर साहेब, यह जीवन व श्वास आपके चरणों में समर्पित है" — इस भाव से सत्यनाम स्मरण करें।',
        'आनंद, क्षमा और कृतज्ञता के साथ शयन करें ताकि अंतर्मन शांत रहे।',
      ],
      pb: [
        'ਸਾਰੀਆਂ ਚਿੰਤਾਵਾਂ ਛੱਡ ਕੇ ਸ਼ਾਂਤ ਚਿੱਤ ਨਾਲ ਬੈਠੋ।',
        '"ਹੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਇਹ ਜੀਵਨ ਆਪ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਸਮਰਪਿਤ ਹੈ" — ਇਸ ਭਾਵ ਨਾਲ ਸਤਯਨਾਮ ਸਿਮਰਨ ਕਰੋ।',
        'ਖਿਮਾ ਤੇ ਸ਼ਾਂਤੀ ਦੇ ਭਾਵ ਨਾਲ ਅਰਾਮ ਕਰੋ।',
      ],
      en: [
        'Set aside worries and tomorrow’s plans, sitting in gentle stillness.',
        'Offer your breath and day at Satguru Kabir Saheb’s feet in quiet Satyanaam remembrance.',
        'Rest in gratitude, forgiveness, and serene peace.',
      ],
    },
    vani: {
      hi: 'जो कुछ कीन्हा आप ही, सेवक की कछु नाहिं।\nसतगुरु चरणन सौंपि कै, सोवै सुख की छाँहि॥',
      pb: 'ਜੋ ਕੁਝ ਕੀਨ੍ਹਾ ਆਪ ਹੀ, ਸੇਵਕ ਦੀ ਕਛੁ ਨਾਹਿਂ।\nਸਤਗੁਰੂ ਚਰਨੀਂ ਸੌਂਪ ਕੇ, ਸੋਵੈ ਸੁੱਖ ਦੀ ਛਾਂਹਿ॥',
      en: 'Surrendering every deed at Satguru’s lotus feet, the seeker rests beneath the serene shade of grace.',
    },
    bhavarth: {
      hi: 'रात्रि समर्पण अहंकार और चिंता को गलाकर गहरी निद्रा व आध्यात्मिक सुरक्षा का भाव जगाता है।',
      pb: 'ਰਾਤ ਦਾ ਸਮਰਪਣ ਹੰਕਾਰ ਤੇ ਚਿੰਤਾ ਨੂੰ ਦੂਰ ਕਰਕੇ ਗਹਿਰੀ ਸ਼ਾਂਤੀ ਬਖ਼ਸ਼ਦਾ ਹੈ।',
      en: 'Nightly surrender dissolves ego and worry, inviting restorative peace and inner steadiness.',
    },
  },
];

export const NityaKarmaSumiranbodhView: React.FC<NityaKarmaSumiranbodhViewProps> = ({
  language,
  onClose,
  onOpenKabirSagar,
  onOpenJantri,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const [selectedId, setSelectedId] = useState<string>(SUMIRANBODH_STEPS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const lk: Language = language === 'pb' || language === 'en' ? language : 'hi';
  const activeStep = SUMIRANBODH_STEPS.find((s) => s.id === selectedId) || SUMIRANBODH_STEPS[0];

  const handleCopy = (step: SumiranStep) => {
    sacredHaptics.lightTap();
    const txt = `॥ सत्यनाम ॥\n\n${step.phase[lk]}\n\n${step.vani[lk]}\n\n${step.bhavarth[lk]}\n\n॥ साहेब बंदगी साहेब ॥`;
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedId(step.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const renderPhaseIcon = (icon: SumiranStep['icon']) => {
    if (icon === 'dawn') return <Sun className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />;
    if (icon === 'midday') return <Flame className="w-4 h-4 text-orange-600 dark:text-orange-300 shrink-0" />;
    if (icon === 'evening') return <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0" />;
    return <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0" />;
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-4 pb-10 space-y-5">
      {/* Header Banner */}
      <div
        style={{
          background: isDarkMode
            ? 'linear-gradient(135deg, #241911 0%, #1B120C 100%)'
            : 'linear-gradient(135deg, #FFFDF7 0%, #FBF0D9 60%, #F5E5C2 100%)',
          borderColor: theme.accentGold,
        }}
        className="rounded-3xl border-2 p-5 sm:p-6 shadow-md space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-md border border-amber-600/40 bg-amber-500/15 text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
              {lk === 'pb' ? 'ਸਲੋਟ #43 • ਬੋਧਸਾਗਰ ਵਿਧੀ' : lk === 'en' ? 'Slot #43 • Bodhsagar Method' : 'स्लॉट #43 • बोधसागर विधि एवं भावार्थ'}
            </span>
            <h1
              style={{ color: theme.sacredMaroon }}
              className="text-xl sm:text-2xl font-black font-serif leading-[1.6]"
            >
              {lk === 'pb'
                ? 'ਨਿੱਤ ਕਰਮ ਸਿਮਰਨਬੋਧ (ਬੋਧਸਾਗਰ ਵਿਧੀ ਤੇ ਭਾਵਾਰਥ)'
                : lk === 'en'
                ? 'Nitya Karma Sumiranbodh (Bodhsagar Method & Meaning)'
                : 'नित्य कर्म सुमिरनबोध (बोधसागर विधि एवं भावार्थ)'}
            </h1>
            <p className="text-xs sm:text-sm font-serif opacity-90 leading-relaxed" style={{ color: theme.textSecondary }}>
              {lk === 'pb'
                ? 'ਸਵੇਰ ਤੋਂ ਰਾਤ ਤੱਕ ਹਰ ਸੁਆਸ ਵਿੱਚ ਸਤਯਨਾਮ ਸਿਮਰਨ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਦਿਨਚਰਿਆ ਵਿਧੀ।'
                : lk === 'en'
                ? 'Daily Satguru Kabir Saheb routine of Satyanaam remembrance from dawn awakening through nightly surrender, rooted in Bodhsagar.'
                : 'प्रातः जागरण से रात्रि शयन तक सत्यनाम सुमिरन व सतगुरु कबीर साहेब जी की बोधसागर-सम्मत पावन नित्य विधि।'}
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{ borderColor: theme.cardBorder, color: theme.sacredMaroon }}
              className="px-3 py-1.5 rounded-xl border bg-white/70 dark:bg-stone-900/70 text-xs font-bold font-serif flex items-center gap-1.5 cursor-pointer hover:opacity-90 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lk === 'pb' ? 'ਵਾਪਸ' : lk === 'en' ? 'Back' : 'वापस'}</span>
            </button>
          )}
        </div>

        {/* Cross-links to Slot #5 Kabir Sagar & Slot #29 Saheb Jantri */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {onOpenKabirSagar && (
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                onOpenKabirSagar();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-amber-50 text-xs font-bold font-serif flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{lk === 'pb' ? 'ਕਬੀਰ ਸਾਗਰ (ਸਲੋਟ #5) ਪੜ੍ਹੋ' : lk === 'en' ? 'Open Kabir Sagar (Slot #5)' : 'कबीर सागर (स्लॉट #5) खोलें'}</span>
            </button>
          )}
          {onOpenJantri && (
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                onOpenJantri();
              }}
              style={{ borderColor: theme.accentGold, color: theme.sacredMaroon }}
              className="px-3.5 py-1.5 rounded-xl border bg-white/80 dark:bg-stone-900/80 hover:bg-amber-500/15 text-xs font-bold font-serif flex items-center gap-1.5 transition cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{lk === 'pb' ? 'ਸਾਹੇਬ ਜੰਤਰੀ (ਸਲੋਟ #29)' : lk === 'en' ? 'Saheb Jantri (Slot #29)' : 'साहेब जंत्री एवं पर्व (स्लॉट #29)'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Phase Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {SUMIRANBODH_STEPS.map((step) => {
          const active = step.id === activeStep.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setSelectedId(step.id);
              }}
              style={{
                backgroundColor: active ? (isDarkMode ? '#3A281A' : '#FDF3DC') : theme.cardBg,
                borderColor: active ? theme.accentGold : theme.cardBorder,
              }}
              className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer space-y-1 shadow-xs ${
                active ? 'ring-2 ring-amber-500/25' : 'hover:opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {renderPhaseIcon(step.icon)}
                <span className="text-[10px] font-bold font-serif text-amber-800 dark:text-amber-300">
                  {step.timeLabel[lk]}
                </span>
              </div>
              <p
                style={{ color: theme.textPrimary }}
                className="text-xs sm:text-sm font-black font-serif leading-snug"
              >
                {step.phase[lk]}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Sumiranbodh Reading Card */}
      <div
        style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-md space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/25 pb-3">
          <div className="flex items-center gap-2.5">
            {renderPhaseIcon(activeStep.icon)}
            <h2 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-xl font-black font-serif">
              {activeStep.phase[lk]}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(activeStep)}
            style={{ borderColor: theme.cardBorder, color: theme.sacredMaroon }}
            className="px-3 py-1.5 rounded-xl border bg-amber-500/10 hover:bg-amber-500/20 text-xs font-bold font-serif flex items-center gap-1.5 cursor-pointer"
          >
            {copiedId === activeStep.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedId === activeStep.id ? (lk === 'en' ? 'Copied' : 'कॉपी हुआ') : (lk === 'en' ? 'Copy' : 'कॉपी करें')}</span>
          </button>
        </div>

        {/* Step-by-step Vidhi */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-black font-serif uppercase tracking-wide text-amber-800 dark:text-amber-300">
            {lk === 'pb' ? 'ਪਾਵਨ ਵਿਧੀ (ਕ੍ਰਮਵਾਰ)' : lk === 'en' ? 'Sacred Practice Steps' : 'पावन बोधसागर विधि (क्रमवार)'}
          </h3>
          <ol className="space-y-2">
            {activeStep.vidhi[lk].map((line, i) => (
              <li
                key={i}
                style={{ backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(253,248,238,0.85)', borderColor: theme.cardBorder }}
                className="p-3 rounded-xl border flex items-start gap-2.5 text-sm font-serif leading-relaxed"
              >
                <span className="w-6 h-6 rounded-full bg-amber-800 text-amber-50 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span style={{ color: theme.textPrimary }}>{line}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Sacred Vani Couplet */}
        <div
          style={{
            background: isDarkMode ? 'rgba(180,83,9,0.12)' : '#FDF8EE',
            borderColor: theme.accentGold,
          }}
          className="p-4 sm:p-5 rounded-2xl border-2 text-center space-y-2"
        >
          <p className="text-xs font-serif font-bold text-amber-800 dark:text-amber-300">
            ॥ सत्यनाम ॥
          </p>
          <p
            style={{ color: isDarkMode ? '#FEF3C7' : '#5C1B1B' }}
            className="text-base sm:text-lg font-black font-serif whitespace-pre-line leading-relaxed"
          >
            {activeStep.vani[lk]}
          </p>
        </div>

        {/* Bhavarth */}
        <div
          style={{ borderColor: theme.cardBorder }}
          className="p-4 rounded-2xl border bg-amber-500/5 space-y-1.5"
        >
          <h3 className="text-xs font-black font-serif text-amber-900 dark:text-amber-200">
            {lk === 'pb' ? 'ਭਾਵਾਰਥ' : lk === 'en' ? 'Inner Meaning' : 'सरल भावार्थ'}
          </h3>
          <p style={{ color: theme.textPrimary }} className="text-sm font-serif leading-relaxed">
            {activeStep.bhavarth[lk]}
          </p>
        </div>
      </div>
    </div>
  );
};
