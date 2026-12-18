import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { ArrowLeft, Heart } from 'lucide-react';

interface RemedyItem {
  id: string;
  category: string;
  label: { hi: string; pb: string; en: string };
  verse: { hi: string; pb: string; en: string };
  remedy: { hi: string; pb: string; en: string };
}

const REMEDIES_DATA: RemedyItem[] = [
  {
    id: 'r-1',
    category: 'anger',
    label: { hi: 'क्रोध शांति (Anger Remedy)', pb: 'ਕ੍ਰੋਧ ਸ਼ਾਂਤੀ', en: 'Anger Relief' },
    verse: {
      hi: 'जब मैं था तब हरि नहीं, अब हरि हैं मैं नाहीं। सब अंधियारा मिट गया, जब दीपक देख्या माहीं।',
      pb: 'ਜਬ ਮੈਂ ਥਾ ਤਬ ਹਰਿ ਨਹੀਂ...',
      en: 'When I was, Hari wasn’t; now Hari is, I am not.',
    },
    remedy: {
      hi: 'अहंकार और क्रोध मन का मैल है। गहरी सांस लें और सतगुरु चरणों में मन को स्थिर करें।',
      en: 'Anger stems from ego. Take deep breaths and surrender the ego to Satguru.',
      pb: 'ਕ੍ਰੋਧ ਅਤੇ ਅਹੰਕਾਰ ਮਨ ਦਾ ਮੈਲ ਹੈ। ਡੂੰਘਾ ਸਾਹ ਲਓ ਤੇ ਸਤਗੁਰੂ ਦਾ ਧਿਆਨ ਧਰੋ।'
    }
  },
  {
    id: 'r-2',
    category: 'fear',
    label: { hi: 'भय निवारण (Fear Relief)', pb: 'ਭੈ ਨਿਵਾਰਣ', en: 'Fear Relief' },
    verse: {
      hi: 'कबीर भय काहू को नहीं, सतगुरु की ओट। राम नाम सुमिरन किया, मिटी सकल खोट।',
      pb: 'ਕਬੀਰ ਭੈ ਕਾਹੂ ਕੋ ਨਹੀਂ...',
      en: 'Kabir, fear none under Satguru’s shelter. Remembering Ram Name removes all flaws.',
    },
    remedy: {
      hi: 'काल और भय से मुक्ति केवल सत्यनाम के आश्रय से संभव है। निर्भीक हो जाएं।',
      en: 'Liberation from fear is found under Satyanaam shelter. Be fearless.',
      pb: 'ਭੈ ਤੋਂ ਮੁਕਤੀ ਸਤਯਨਾਮ ਦੇ ਆਸ਼ਰੇ ਨਾਲ ਸੰਭਵ ਹੈ।'
    }
  },
  {
    id: 'r-3',
    category: 'worry',
    label: { hi: 'चिंता मुक्ति (Worry Release)', pb: 'ਚਿੰਤਾ ਮੁਕਤੀ', en: 'Worry Release' },
    verse: {
      hi: 'चिंता ऐसी डाकिनी, काट कलेजा खाए। जो जन सुमिरन ना करे, ताको काल खाए।',
      pb: 'ਚਿੰতা ਐਸੀ ਡਾਕਿਨੀ...',
      en: 'Worry is a witch eating the heart. Those who don’t do Simran are consumed by time.',
    },
    remedy: {
      hi: 'अनावश्यक चिंता छोड़कर सतगुरु पर अटूट विश्वास रखें। आपका हर श्वास उनकी देखरेख में है।',
      en: 'Abandon useless worry and place total trust in Satguru. Every breath is in His care.',
      pb: 'ਫਜ਼ੂਲ ਚਿੰਤਾ ਛੱਡ ਕੇ ਸਤਗੁਰੂ ਉੱਤੇ ਅਟੁੱਟ ਭਰੋਸਾ ਰੱਖੋ।'
    }
  },
  {
    id: 'r-4',
    category: 'ego',
    label: { hi: 'अहंकार त्याग (Ego Release)', pb: 'ਅਹੰਕਾਰ ਤਿਆਗ', en: 'Ego Release' },
    verse: {
      hi: 'बड़ा हुआ तो क्या हुआ, जैसे पेड़ खजूर। पंथी को छाया नहीं, फल लागे अति दूर।',
      pb: 'बड़ा हुआ तो क्या हुआ...',
      en: 'So what if you are tall like a date palm? No shade for travelers, fruit is too far.',
    },
    remedy: {
      hi: 'विनम्रता ही सच्चे संत की पहचान है। मैं-पन छोड़कर दास भाव अपनाएं।',
      en: 'Humility is the hallmark of a true seeker. Drop ego and embrace servant spirit.',
      pb: 'ਵਿਨਮ੍ਰਤਾ ਹੀ ਸੱਚੇ ਸੰਤ ਦੀ ਪਛਾਣ ਹੈ। ਹੰਕਾਰ ਤਿਆਗੋ।'
    }
  }
];

interface InnerPeaceRemedyProps {
  onClose?: () => void;
}

export const InnerPeaceRemedyView: React.FC<InnerPeaceRemedyProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('anger');

  const currentRemedy = REMEDIES_DATA.find((r) => r.category === selectedCategory) || REMEDIES_DATA[0];

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਕ੍ਰੋਧ, ਭੈ, ਚਿੰਤਾ ਤੇ ਅਹੰਕਾਰ ਨਿਵਾਰਣ ਬਾਣੀ' : language === 'en' ? 'Inner Peace Remedy Vani' : 'क्रोध, भय, चिंता व अहंकार निवारण वाणी'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਮਾਨਸਿਕ ਅਸ਼ਾਂਤੀ ਤੇ ਨਕਾਰਾਤਮਕ ਭਾਵਾਂ ਲਈ ਤੁਰੰਤ ਰਾਹਤ ਬਾਣੀ' : language === 'en' ? 'Instant emotional state selector with targeted comforting Sakhis and calming reflection' : 'भावनात्मक असंतुलन, क्रोध व चिंता निवारण हेतु सतगुरु की पावन सात्विक सांत्वना'}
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

      <div className="flex gap-2 overflow-x-auto pb-1">
        {REMEDIES_DATA.map((r) => (
          <button
            key={r.category}
            onClick={() => setSelectedCategory(r.category)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-serif border whitespace-nowrap transition cursor-pointer ${
              selectedCategory === r.category ? 'bg-amber-600 text-white border-amber-600 shadow-xs' : 'border-stone-300 dark:border-zinc-700'
            }`}
          >
            {r.label[language] || r.label.hi}
          </button>
        ))}
      </div>

      {currentRemedy && (
        <div
          className="p-6 sm:p-8 rounded-3xl border-2 space-y-6 shadow-md"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
        >
          <div className="space-y-3">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200">
              {currentRemedy.label[language] || currentRemedy.label.hi}
            </span>
            <p className="text-base sm:text-lg font-bold font-serif leading-relaxed" style={{ color: theme.sacredMaroon }}>
              &quot;{currentRemedy.verse[language] || currentRemedy.verse.hi}&quot;
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
            <span className="text-xs font-black font-serif text-emerald-800 dark:text-emerald-300">
              🌿 मानसिक शांति व समाधान:
            </span>
            <p className="text-xs sm:text-sm font-serif leading-relaxed opacity-90" style={{ color: theme.textPrimary }}>
              {currentRemedy.remedy[language] || currentRemedy.remedy.hi}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
