import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { CalendarDays, Sparkles, ArrowLeft, Star } from 'lucide-react';

interface ParvaItem {
  id: string;
  title: { hi: string; pb: string; en: string };
  timing: { hi: string; pb: string; en: string };
  significance: { hi: string; pb: string; en: string };
  observance: { hi: string; pb: string; en: string };
}

const PARVAS_DATA: ParvaItem[] = [
  {
    id: 'p-1',
    title: {
      hi: 'सतगुरु कबीर प्रकट दिवस (ज्येष्ठ पूर्णिमा)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਪ੍ਰਗਟ ਦਿਵਸ',
      en: 'Satguru Kabir Prakat Diwas (Jyeshtha Purnima)',
    },
    timing: { hi: 'ज्येष्ठ पूर्णिमा (मई / जून)', pb: 'ਜੇਠ ਪੂਰਨਿਮਾ', en: 'Jyeshtha Purnima (May / June)' },
    significance: {
      hi: 'काशी की लहर तारा झील पर सतगुरु कबीर साहेब का प्रकटीकरण दिवस।',
      en: 'The sacred appearance day of Satguru Kabir Saheb at Lahartara lake, Kashi.',
      pb: 'ਕਾਸ਼ੀ ਦੀ ਲਹਰ ਤਾਰਾ ਝੀਲ ਉੱਤੇ ਪ੍ਰਗਟਿਵ ਦਿਵਸ।'
    },
    observance: {
      hi: 'अखंड पाठ, विशेष सत्संग, चौका आरती एवं दीपदान।',
      en: 'Akhand Path, special Satsang, Chouka Aarti and lamp lighting.',
      pb: 'ਅਖੰਡ ਪਾਠ, ਵਿਸ਼ੇਸ਼ ਸਤਿਸੰਗ ਤੇ ਚੌਕਾ ਆਰਤੀ।'
    }
  },
  {
    id: 'p-2',
    title: {
      hi: 'दामाखेड़ा संत समागम एवं वार्षिकोत्सव',
      pb: 'ਦਾਮਾਖੇੜਾ ਸੰਤ ਸਮਾਗਮ',
      en: 'Damakheda Sant Samagam & Annual Festival',
    },
    timing: { hi: 'माघ मास / विशेष तिथियाँ', pb: 'ਮਾਘ ਮਾਸ', en: 'Magh Month / Special Dates' },
    significance: {
      hi: 'छत्तीसगढ़ स्थित दामाखेड़ा प्रकाश कुंज धाम में देश-विदेश के संतों का महापर्व।',
      en: 'Grand annual gathering of saints and seekers at Dhamakheda Dham, Chhattisgarh.',
      pb: 'ਦਾਮਾਖੇੜਾ ਪ੍ਰਕਾਸ਼ ਪੁੰਜ ਧਾਮ ਵਿੱਚ ਸੰਤਾਂ ਦਾ ਮਹਾਂਪਰਬ।'
    },
    observance: {
      hi: 'सत्संग प्रवचन, भंडारा, गुरु वंदना एवं नाम दीक्षा।',
      en: 'Discourses, community feast (bhandara), Guru Vandana and Naam initiation.',
      pb: 'ਸਤਿਸੰਗ ਪ੍ਰਵਚਨ, ਭੰਡਾਰਾ ਤੇ ਗੁਰੂ ਵੰਦਨਾ।'
    }
  },
  {
    id: 'p-3',
    title: {
      hi: 'प्रत्येक पूर्णिमा (पूनो व्रत एवं महात्म्य)',
      pb: 'ਪ੍ਰਤਿਏਕ ਪੂਰਨਿਮਾ (ਪੂਨੋ ਵਰਤ)',
      en: 'Every Purnima (Poono Vrat & Mahatmya)',
    },
    timing: { hi: 'हर माह की पूर्णिमा तिथि', pb: 'ਹਰ ਮਾਹ ਦੀ ਪੂਰਨਿमा', en: 'Every Month Purnima' },
    significance: {
      hi: 'पूनो का दिन सतगुरु स्मरण, उपवास और पूर्ण प्रकाश के प्रतीक के रूप में मनाया जाता है।',
      en: 'Dedicated day for fasting, intense Satguru Simran and contemplation.',
      pb: 'ਪੂਨੋ ਦਾ ਦਿਨ ਸਤਗੁਰੂ ਸਿਮਰਨ ਤੇ ਵਰਤ ਵਜੋਂ ਮਨਾਇਆ ਜਾਂਦਾ ਹੈ।'
    },
    observance: {
      hi: 'सात्विक उपवास, पूनो महात्म्य पाठ (Slot #1) व संध्या चौका आरती।',
      en: 'Sattvic fast, Poono Mahatmya reading (Slot #1) and evening Chouka Aarti.',
      pb: 'ਸਾਤਵਿਕ ਵਰਤ, ਪੂਨੋ ਮਹਾਤਮ੍ਯ ਪਾਠ ਤੇ ਸੰਧਿਆ ਆਰਤੀ।'
    }
  }
];

interface KabirPanthCalendarProps {
  onClose?: () => void;
}

export const KabirPanthCalendar: React.FC<KabirPanthCalendarProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਕਬੀਰ ਪੰਥਕ ਪर्व, ਮੇਲਾ ਤੇ ਉਤਸਵ ਕੈਲੰਡਰ' : language === 'en' ? 'Kabir Panth Parva, Mela & Utsav Calendar' : 'कबीर पंथिक पर्व, मेला एवं उत्सव कैलेंडर'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਪ੍ਰਮੁੱਖ ਪੰਥਕ ਦਿਹਾੜੇ, ਪੂਨੋ ਤੇ ਉਤਸਵਾਂ ਦਾ ਮਹਾਤਮ' : language === 'en' ? 'Curated calendar of major Kabir Panth occasions and observances' : 'कबीर पंथ के प्रमुख पर्वों, मेलों एवं पूनो व्रतों की पावन मार्गदर्शिका'}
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
        {PARVAS_DATA.map((p) => (
          <div
            key={p.id}
            className="p-5 sm:p-6 rounded-2xl border-2 space-y-3 shadow-sm"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200 flex items-center gap-1">
                <Star className="w-3 h-3 text-amber-600" />
                {p.timing[language] || p.timing.hi}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {p.title[language] || p.title.hi}
            </h2>
            <p className="text-xs sm:text-sm font-serif leading-relaxed" style={{ color: theme.textPrimary }}>
              <b>महत्व:</b> {p.significance[language] || p.significance.hi}
            </p>
            <p className="text-xs font-serif leading-relaxed text-emerald-800 dark:text-emerald-300 font-bold">
              <b>विधि व अनुष्ठान:</b> {p.observance[language] || p.observance.hi}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
