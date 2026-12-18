import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { ShieldAlert, ArrowLeft, Sparkles, BookOpen } from 'lucide-react';

interface VairagyaItem {
  id: string;
  title: { hi: string; pb: string; en: string };
  verse: { hi: string; pb: string; en: string };
  bhavarth: { hi: string; pb: string; en: string };
}

const VAIRAGYA_DATA: VairagyaItem[] = [
  {
    id: 'v-1',
    title: {
      hi: 'दुर्लभ मनुष्य जन्म और काल का भय',
      pb: 'ਦੁਰਲਭ ਮਨੁੱਖ ਜਨਮ',
      en: 'Rare Human Birth & Fear of Time',
    },
    verse: {
      hi: 'मानुष जन्म दुर्लभ है, मिले न बारंबार। तरुवर ज्यों पत्ता झड़े, बहुरि न लागे डार।',
      pb: 'ਮਾਨੁਸ਼ ਜਨਮ ਦੁਰਲਭ ਹੈ, ਮਿਲੇ ਨ ਬਾਰੰਬਾਰ।',
      en: 'Human birth is rare, won’t get again. Like leaf from tree, branch never gets it back.',
    },
    bhavarth: {
      hi: 'यह मानव शरीर अत्यंत दुर्लभ है। इसे व्यर्थ न गंवाएं, सत्यनाम सुमिरन कर अपना कल्याण करें।',
      en: 'This human life is immensely precious. Do not waste it in illusion; realize Satyanaam.',
      pb: 'ਇਹ ਮਾਨੁਸ਼ ਜਨਮ ਅਤਿ ਦੁਰਲੱਭ ਹੈ। ਇਸ ਨੂੰ ਵਿਅਰਥ ਨਾ ਗਵਾਓ।'
    }
  },
  {
    id: 'v-2',
    title: {
      hi: 'काल चेतावनी — रात गँवाई सोय के',
      pb: 'ਕਾਲ ਚੇਤਾਵਨੀ',
      en: 'Kaal Chetawani — Nights Spent Sleeping',
    },
    verse: {
      hi: 'रात गँवाई सोय के, दिवस गँवाई खाय। हीरा जन्म अमोलक, कौड़ी बदले जाय।',
      pb: 'ਰਾਤ ਗਵਾਈ ਸੋਇ ਕੇ, ਦਿਵਸ ਗਵਾਈ ਖਾਇ।',
      en: 'Nights spent sleeping, days in eating. Diamond birth traded for a shell.',
    },
    bhavarth: {
      hi: 'माया मोह में मनुष्य जीवन रूपी अनमोल हीरा कौड़ी के भाव गंवाया जा रहा है। सचेत हो जाएं!',
      en: 'The priceless diamond of human life is being squandered for worldly trifles. Wake up!',
      pb: 'ਮਾਇਆ ਮੋਹ ਵਿੱਚ ਮਨੁੱਖ ਜੀਵਨ ਰੂਪੀ ਹੀਰਾ ਕੌਡੀ ਬਦਲੇ ਗਵਾਇਆ ਜਾ ਰਿਹਾ ਹੈ।'
    }
  }
];

interface VairagyaChetawaniReaderProps {
  onClose?: () => void;
}

export const VairagyaChetawaniReader: React.FC<VairagyaChetawaniReaderProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਵੈਰਾਗ ਤੇ ਕਾਲ-ਚੇਤਾਵਨੀ ਵਿਸ਼ੇਸ਼ ਪਾਠ' : language === 'en' ? 'Vairagya & Kaal-Chetawani Anthology' : 'वैराग्य एवं काल-चेतावनी विशेष पाठ'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਸੰਸਾਰੀ ਮੋਹ ਤਿਆਗਣ ਤੇ ਕਾਲ ਦੇ ਭੈ ਤੋਂ ਸੁਚੇਤ ਹੋਣ ਦੀ ਬਾਣੀ' : language === 'en' ? 'Authentic Kabir Vani on detachment and awakening before time passes' : 'संसार की असारता, वैराग्य एवं काल के प्रभाव से मुक्ति हेतु विशेष वाणी संग्रह'}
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

      <div className="grid grid-cols-1 gap-4">
        {VAIRAGYA_DATA.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-3xl border-2 space-y-4 shadow-sm"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
          >
            <h2 className="text-sm font-black font-serif uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {item.title[language] || item.title.hi}
            </h2>
            <p className="text-base sm:text-lg font-bold font-serif leading-relaxed" style={{ color: theme.sacredMaroon }}>
              "{item.verse[language] || item.verse.hi}"
            </p>
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
              <span className="text-xs font-black font-serif text-amber-900 dark:text-amber-200">
                💡 मर्म व सार:
              </span>
              <p className="text-xs font-serif leading-relaxed opacity-90" style={{ color: theme.textPrimary }}>
                {item.bhavarth[language] || item.bhavarth.hi}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
