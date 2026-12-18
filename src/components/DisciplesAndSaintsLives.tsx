import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Crown, ArrowLeft, BookOpen, Sparkles } from 'lucide-react';

interface DiscipleItem {
  id: string;
  name: { hi: string; pb: string; en: string };
  role: { hi: string; pb: string; en: string };
  episode: { hi: string; pb: string; en: string };
  teaching: { hi: string; pb: string; en: string };
}

const DISCIPLES_DATA: DiscipleItem[] = [
  {
    id: 'd-1',
    name: { hi: 'धनी धर्मदास साहेब', pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ', en: 'Dhani Dharamdas Saheb' },
    role: { hi: 'मुख्य उत्तराधिकारी व शिष्य', pb: 'ਮੁੱਖ ਉਤਰਾਧਿਕਾਰੀ', en: 'Primary Successor & Disciple' },
    episode: {
      hi: 'बांधवगढ़ के अमीर व्यापारी जो सतगुरु कबीर साहेब की वाणी सुन अपना सर्वस्व त्यागकर चरणों में समर्पित हो गए। सतगुरु ने इन्हें बीजक ग्रंथ की रचना का आशीर्वाद दिया।',
      en: 'A wealthy merchant of Bandhavgarh who surrendered all wealth at Satguru Kabir Saheb’s feet, receiving the blessing to compile the Bijak Granth.',
      pb: 'ਬਾਂਧਵਗੜ੍ਹ ਦੇ ਅਮੀਰ ਵਪਾਰੀ ਜਿਨ੍ਹਾਂ ਨੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਰਣਾਂ ਵਿੱਚ ਸਭ ਕੁਝ ਅਰਪਣ ਕਰ ਦਿੱਤਾ।'
    },
    teaching: {
      hi: 'पूर्ण समर्पण और गुरुभक्ति ही मुक्ति का मार्ग है।',
      en: 'Total surrender and Guru devotion is the sole path to liberation.',
      pb: 'ਪੂਰਨ ਸਮਰਪਣ ਅਤੇ ਗੁਰੂਭਗਤੀ ਹੀ ਮੁਕਤੀ ਦਾ ਮਾਰਗ ਹੈ।'
    }
  },
  {
    id: 'd-2',
    name: { hi: 'कमाल और कमाली जी', pb: 'ਕਮਾਲ ਅਤੇ ਕਮਾਲੀ ਜੀ', en: 'Kamal and Kamali Ji' },
    role: { hi: 'सुपुत्र एवं सुपुत्री', pb: 'ਸਪੁਤ੍ਰ ਤੇ ਸਪੁਤ੍ਰੀ', en: 'Son & Daughter' },
    episode: {
      hi: 'सतगुरु कबीर साहेब के सुपुत्र कमाल और सुपुत्री कमाली जी ने आजीवन ब्रह्मचर्य और सत्यनाम की निष्काम सेवा का व्रत निभाया।',
      en: 'Satguru Kabir Saheb’s son Kamal and daughter Kamali lived lives of celibacy and unwavering devotion to Satyanaam.',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਸਪੁਤ੍ਰ ਕਮਾਲ ਅਤੇ ਸਪੁਤ੍ਰੀ ਕਮਾਲੀ ਜੀ ਨੇ ਆਜੀਵਨ ਬ੍ਰਹਮਚਰਜ ਦਾ ਪਾਲਣ ਕੀਤਾ।'
    },
    teaching: {
      hi: 'पारिवारिक जीवन में रहते हुए भी परमार्थ और नाम सिमरन सर्वोपरि है।',
      en: 'Remaining detached in worldly life while keeping supreme devotion to Truth.',
      pb: 'ਪਰਿਵਾਰਕ ਜੀਵਨ ਵਿੱਚ ਰਹਿੰਦਿਆਂ ਪਰਮਾਰਥ ਸਭ ਤੋਂ ਉੱਤਮ ਹੈ।'
    }
  },
  {
    id: 'd-3',
    name: { hi: 'सुरतिगोपाल साहेब', pb: 'ਸੁਰਤਿਗੋਪਾਲ ਸਾਹੇਬ', en: 'Suratigopal Saheb' },
    role: { hi: 'प्रथम आचार्य (कबीर चौरा)', pb: 'ਪ੍ਰਥਮ ਆਚਾਰਯ', en: 'First Acharya (Kabir Chaura)' },
    episode: {
      hi: 'कबीर चौरा मठ के प्रथम आचार्य जिन्होंने काशी में सतगुरु के उपदेशों का व्यापक प्रचार-प्रसार किया।',
      en: 'The first Acharya of Kabir Chaura Math who extensively propagated Satguru’s teachings in Kashi.',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮਠ ਦੇ ਪ੍ਰਥਮ ਆਚਾਰਯ ਜਿਨ੍ਹਾਂ ਨੇ ਕਾਸ਼ੀ ਵਿੱਚ ਪ੍ਰਚਾਰ ਕੀਤਾ।'
    },
    teaching: {
      hi: 'संत परंपरा और साखी संदेश को जन-जन तक पहुँचाना।',
      en: 'Spreading the Saint tradition and Sakhi wisdom to every seeker.',
      pb: 'ਸੰਤ ਪਰੰਪਰਾ ਅਤੇ ਸਾਖੀ ਸੰਦੇਸ਼ ਨੂੰ ਜਨ-ਜਨ ਤੱਕ ਪਹੁੰਚਾਉਣਾ।'
    }
  }
];

interface DisciplesAndSaintsLivesProps {
  onClose?: () => void;
}

export const DisciplesAndSaintsLives: React.FC<DisciplesAndSaintsLivesProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਪ੍ਰਮੁੱਖ ਸ਼ਿੱਖ ਤੇ ਸੰਤ ਚਰਿੱਤਰ' : language === 'en' ? 'Lives of Principal Disciples & Saints' : 'प्रमुख शिष्य एवं संत चरित्र'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਧਨੀ ਧਰਮਦਾਸ, ਕਮਾਲ-ਕਮਾਲੀ ਤੇ ਮੁੱਖ ਸੰਤਾਂ ਦੇ ਜੀਵਨ ਪ੍ਰਸੰਗ' : language === 'en' ? 'Biographical episodes of revered disciples and saints of the tradition' : 'धनी धर्मदास साहेब, कमाल-कमाली एवं परंपरा के प्रमुख संतों के प्रेरक जीवन प्रसंग'}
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
        {DISCIPLES_DATA.map((d) => (
          <div
            key={d.id}
            className="p-6 rounded-3xl border-2 space-y-3 shadow-sm"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200">
                {d.role[language] || d.role.hi}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {d.name[language] || d.name.hi}
            </h2>
            <p className="text-xs sm:text-sm font-serif leading-relaxed" style={{ color: theme.textPrimary }}>
              <b>जीवन प्रसंग:</b> {d.episode[language] || d.episode.hi}
            </p>
            <p className="text-xs font-serif leading-relaxed text-emerald-800 dark:text-emerald-300 font-bold">
              <b>मुख्य संदेश:</b> {d.teaching[language] || d.teaching.hi}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
