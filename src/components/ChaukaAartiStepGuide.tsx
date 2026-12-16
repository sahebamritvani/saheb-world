import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Flame, ArrowLeft } from 'lucide-react';

interface ChaukaGuideProps {
  onClose?: () => void;
}

export const ChaukaAartiStepGuide: React.FC<ChaukaGuideProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();

  const steps = [
    { step: 'चरण १', title: 'चौका स्थल की शुद्धि व पवित्रता', desc: 'सत्संग कक्ष या पूजा स्थल को गोबर/जल से लीपकर पूर्ण सात्विक और स्वच्छ बनाएं।' },
    { step: 'चरण २', title: 'आवश्यक सामग्री सूची', desc: 'सतगुरु चित्र, दीप, धूप, कपूर, अक्षत, पुष्प, नारियल, पताशा और सात्विक भोग प्रसाद तैयार रखें।' },
    { step: 'चरण ३', title: 'आसन व चौका मांडना', desc: 'पवित्र विधि से पारंपरिक चौका रेखांकन कर बीच में सतगुरु आसन स्थापित करें।' },
    { step: 'चरण ४', title: 'सतगुरु वंदना एवं मंगलाचरण', desc: 'उपस्थित सभी प्रेमी जन हाथ जोड़कर सतगुरु कबीर साहेब की मंगलाचरण वंदना गाएं।' },
    { step: 'चरण ५', title: 'प्रज्वलन एवं धूप दीप', desc: 'शुद्ध घी का दीपक और सुगंधित धूप प्रज्वलित कर वातावरण को सुरभित करें।' },
    { step: 'चरण ६', title: 'आरती गान (जय कबीर साहेब)', desc: 'ताल व लयबद्ध तरीके से पारंगत स्वर में जय सतगुरु कबीर आरती का सामूहिक गान करें।' },
    { step: 'चरण ७', title: 'क्षमा प्रार्थना व आरती अर्पण', desc: 'भूलचूक की क्षमा मांगते हुए सतगुरु चरणों में आरती समर्पित करें।' },
    { step: 'चरण ८', title: 'प्रसाद वितरण व समापन', desc: 'उपस्थित सभी साधकों में सात्विक प्रसाद वितरित कर सत्यनाम स्मरण के साथ समापन करें।' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਚੌਕਾ-ਆਰਤੀ ਤੇ ਪੂਜਾ-ਵਿਧੀ ਚਰਣਬੱਧ ਪ੍ਰਸ਼ਿਕਸ਼ਕ' : language === 'en' ? 'Chauka-Aarti Step-by-Step Guide' : 'चौका-आरती एवं पूजा-विधि चरणबद्ध प्रशिक्षक'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਪਾਰੰਪਰਿਕ ਚੌਕਾ ਆਰਤੀ ਦੀ ਤਿਆਰੀ, ਸਮੱਗਰੀ ਤੇ ਵਿਧੀ' : language === 'en' ? 'Traditional step-by-step instructions for Chauka Aarti preparation and execution' : 'चौका-आरती की पारंपरिक तैयारी, सामग्री सूची एवं चरणबद्ध अनुष्ठान विधि'}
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
        {steps.map((st, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl border-2 space-y-2 shadow-xs"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
          >
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200">
              {st.step}
            </span>
            <h2 className="text-sm font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {st.title}
            </h2>
            <p className="text-xs font-serif leading-relaxed opacity-90" style={{ color: theme.textPrimary }}>
              {st.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
