import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Feather, ArrowLeft, Sun, Clock, ShieldCheck, Apple } from 'lucide-react';

interface SattvicDietGuideProps {
  onClose?: () => void;
}

export const SattvicDietGuide: React.FC<SattvicDietGuideProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();

  const sections = [
    {
      title: '1. ब्रह्ममुहूर्त जागरण (Brahmamuhurta Awakening)',
      icon: Sun,
      points: [
        'सूर्योदय से 1.5 घंटे पूर्व (लगभग 4:00 से 4:30 बजे के बीच) शैया त्यागें।',
        'उठते ही सतगुरु स्मरण एवं \'सत्यनाम\' का सुमिरन करें।',
        'मुख प्रक्षालन कर ताजे जल से स्नान कर निर्मल वस्त्र धारण करें।'
      ]
    },
    {
      title: '2. सात्विक आहार नियम (Sattvic Diet Rules)',
      icon: Apple,
      points: [
        'पूर्णतः शाकाहारी, ताजा, शुद्ध एवं गरिष्ठता रहित भोजन ग्रहण करें।',
        'लहसुन, प्याज, मांसाहार, मदिरा एवं नशीले पदार्थों का पूर्ण त्याग अनिवार्य है।',
        'भोजन से पूर्व सतगुरु को भोग अर्पित कर प्रसाद रूप में कृतज्ञता पूर्वक ग्रहण करें।'
      ]
    },
    {
      title: '3. दैनिक साधना समय-सारणी (Daily Sadhana Timetable)',
      icon: Clock,
      points: [
        'प्रातःकाल: ब्रह्ममुहूर्त सुमिरन, नितनेम पाठ एवं ध्यान (1 घंटा)।',
        'मध्याह्न: गायत्री स्मरण व मध्य-दिन स्मरण।',
        'संध्याकाल: संध्या आरती, साखी स्वाध्याय व चिंतन (45 मिनट)।'
      ]
    },
    {
      title: '4. शील-संयम आचार (Moral Purity & Conduct)',
      icon: ShieldCheck,
      points: [
        'सत्य बोलना, चोरी न करना, परस्त्री/परपुरुष का त्याग व अहिंसा का पालन।',
        'क्रोध, लोभ, मोह, अहंकार और ईर्ष्या से निरंतर सजग रहना।',
        'हर जीव के प्रति करुणा भाव रखना और निष्काम सेवा करना।'
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Feather className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਸਾਤਵਿਕ ਆਹਾਰ, ਦਿਨਚਰਿਆ ਤੇ ਬ੍ਰਹਮਮੁਹੂਰਤ ਮਾਰਗਦਰਸ਼ਿਕਾ' : language === 'en' ? 'Sattvic Diet, Dinacharya & Brahmamuhurta Guide' : 'सात्विक आहार, दिनचर्या एवं ब्रह्ममुहूर्त मार्गदर्शिका'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਰੂਹਾਨੀ ਜੀਵਨ ਸ਼ੈਲੀ ਤੇ ਸਾਧਨਾ ਨਿਯਮ' : language === 'en' ? 'Structured spiritual lifestyle and daily discipline guide' : 'पंथिक मर्यादा अनुसार उच्च सात्विक जीवनचर्या एवं आहार नियम'}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sections.map((sec, idx) => {
          const Icon = sec.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl border-2 space-y-3 shadow-xs"
              style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-black font-serif" style={{ color: theme.sacredMaroon }}>
                  {sec.title}
                </h2>
              </div>
              <ul className="space-y-2 pl-2">
                {sec.points.map((pt, i) => (
                  <li key={i} className="text-xs font-serif leading-relaxed flex items-start gap-2" style={{ color: theme.textPrimary }}>
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
