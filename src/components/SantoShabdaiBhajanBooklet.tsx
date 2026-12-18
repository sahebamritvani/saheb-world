import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Music, Search, ArrowLeft, Sparkles } from 'lucide-react';

interface BhajanItem {
  id: string;
  title: { hi: string; pb: string; en: string };
  raag: { hi: string; pb: string; en: string };
  taal: { hi: string; pb: string; en: string };
  tek: { hi: string; pb: string; en: string };
  verses: Array<{ hi: string; pb: string; en: string }>;
  bhavarth: { hi: string; pb: string; en: string };
}

const BHAJANS_DATA: BhajanItem[] = [
  {
    id: 'bhajan-1',
    title: {
      hi: 'चादरिया झीनी रे झीनी',
      pb: 'ਚਾਦਰੀਆ ਝੀਨੀ ਰੇ ਝੀਨੀ',
      en: 'Chadariya Jheeni Re Jheeni',
    },
    raag: { hi: 'भैरवी', pb: 'ਭੈਰਵੀ', en: 'Bhairavi' },
    taal: { hi: 'कहरवा (4/4)', pb: 'ਕਹਰਵਾ', en: 'Kaharwa (4/4)' },
    tek: {
      hi: 'टेक: अष्ट कमल दल चरखा डोलै, पाँच तत्व की बनी झीनी चदरिया।',
      en: 'Refrain: Eight-petal lotus spins the wheel, woven of five elements this fine veil.',
      pb: 'टेक: ਅਸ਼ਟ ਕਮਲ ਦਲ ਚਰਖਾ ਡੋਲੈ, ਪੰਜ ਤਤ੍ਵ ਦੀ ਬਣੀ ਝੀਨੀ ਚदरिया।',
    },
    verses: [
      {
        hi: 'सो दिन बिनसे रंग को लागा, सूत-सूत कर बीनी चदरिया।',
        pb: 'ਸੋ ਦਿਨ ਬਿਨਸੇ ਰੰਗ ਕੋ ਲਾਗਾ, ਸੂਤ-ਸੂਤ ਕਰ ਬੀਨੀ ਚਦਰਿਆ।',
        en: 'Days passed as colors absorbed, thread by thread this veil was spun.',
      },
      {
        hi: 'दास कबीर जतन से ओढ़ी, ज्यों की त्यों धर दीनी चदरिया।',
        pb: 'ਦਾਸ ਕਬੀਰ ਜਤਨ ਸੇ ਓਢ਼ੀ, ਜਿਉਂ ਕੀ ਤਿਉਂ ਧਰ ਦੀਨੀ ਚਦਰਿਆ।',
        en: 'Servant Kabir wore it with care, returning it pure as it was given.',
      },
    ],
    bhavarth: {
      hi: 'यह मानव शरीर पाँच तत्वों से बनी एक सुंदर चादर है जिसे अंत में ज्यों का त्यों संभाल कर रखना होता है।',
      en: 'The human body is a sacred veil woven from five elements, to be returned pure.',
      pb: 'ਇਹ ਮਾਨਵ ਸਰੀਰ ਪੰਜ ਤਤ੍ਵਾਂ ਦੀ ਬਣੀ ਚਾਦਰ ਹੈ ਜਿਸ ਨੂੰ ਅੰਤ ਵਿੱਚ ਸ਼ੁੱਧ ਮੋੜਨਾ ਹੁੰਦਾ ਹੈ।',
    },
  },
  {
    id: 'bhajan-2',
    title: {
      hi: 'लागी लगन छुटे ना कभी भाई',
      pb: 'ਲਾਗੀ ਲਗਨ ਛੁਟੇ ਨ ਕਭੀ ਭਾਈ',
      en: 'Laagi Lagan Chhute Na Kabhi Bhai',
    },
    raag: { hi: 'प्रभाती', pb: 'ਪ੍ਰਭਾਤੀ', en: 'Prabhati' },
    taal: { hi: 'दादरा (6 मात्रा)', pb: 'ਦਾਦਰਾ', en: 'Dadra (6 Beats)' },
    tek: {
      hi: 'टेक: लागी लगन सतगुरु चरणन में, अब काहे का डर भाई।',
      en: 'Refrain: Devotion anchored at Satguru feet, what is there to fear now.',
      pb: 'टेक: ਲਾਗੀ ਲਗਨ सतगुरु चरणਨ में, अब काहे का डर भाई।',
    },
    verses: [
      {
        hi: 'विषय विकार सब दूर भगाए, नाम-अमृत उर छाई।',
        pb: 'विषय विकार सब दूर भगाए, नाम-अमृत उर छाई।',
        en: 'All worldly illusions vanished, the nectar of Satyanaam filled the heart.',
      },
    ],
    bhavarth: {
      hi: 'सतगुरु चरणों में सच्ची लगन लग जाने पर सारे भय और विकार स्वतः समाप्त हो जाते हैं।',
      en: 'True devotion at Satguru feet dissolves all fears and worldly afflictions.',
      pb: 'सतगुरु ਚਰਣਾਂ ਵਿੱਚ ਸੱਚੀ ਲਗਨ ਲੱਗਣ ਨਾਲ ਸਾਰੇ ਭੈ ਖਤਮ ਹੋ ਜਾਂਦੇ ਹਨ।',
    },
  },
];

interface SantoShabdaiBhajanBookletProps {
  onClose?: () => void;
}

export const SantoShabdaiBhajanBooklet: React.FC<SantoShabdaiBhajanBookletProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme, isDarkMode } = useAppTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBhajan, setActiveBhajan] = useState<BhajanItem | null>(null);

  const filtered = BHAJANS_DATA.filter((b) => {
    const q = searchQuery.toLowerCase();
    return (
      b.title.hi.toLowerCase().includes(q) ||
      b.title.en.toLowerCase().includes(q) ||
      b.raag.hi.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਸੰਤੋ ਸ਼ਬਦਈ ਭਜਨ ਤੇ ਰਾਗ-ਤਾਲੀ ਪੁस्तिका' : language === 'en' ? 'Kabir Bhajan & Raag-Taali Booklet' : 'सतगुरु कबीर साहेब के भजन एवं राग-ताली पुस्तिका'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਸਮੂਹਿਕ ਸੰਗੀਤ ਤੇ ਸਤਿਸੰਗ ਭਜਨ ਭੰਡਾਰ' : language === 'en' ? 'Authentic Satsang Bhajans with Raag, Taal & Refrain Markers' : 'पारंपरिक राग, ताल एवं टेक (Refrain) संकेतों सहित पवित्र सत्संग भजन संग्रह'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:bg-amber-500/10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}</span>
          </button>
        )}
      </div>

      {activeBhajan ? (
        <div className="p-5 sm:p-6 rounded-2xl border-2 space-y-4" style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}>
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-800 dark:text-amber-200">
                राग: {activeBhajan.raag[language] || activeBhajan.raag.hi} • ताल: {activeBhajan.taal[language] || activeBhajan.taal.hi}
              </span>
              <h2 className="text-base sm:text-lg font-black font-serif mt-1" style={{ color: theme.sacredMaroon }}>
                {activeBhajan.title[language] || activeBhajan.title.hi}
              </h2>
            </div>
            <button
              onClick={() => setActiveBhajan(null)}
              className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-900 dark:text-amber-200 text-xs font-bold font-serif cursor-pointer"
            >
              सूची पर लौटें
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-bold font-serif text-amber-900 dark:text-amber-200">
            {activeBhajan.tek[language] || activeBhajan.tek.hi}
          </div>

          <div className="space-y-3 pt-2">
            {activeBhajan.verses.map((v, i) => (
              <p key={i} className="text-sm font-serif leading-relaxed" style={{ color: theme.textPrimary }}>
                {v[language] || v.hi}
              </p>
            ))}
          </div>

          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1">
            <span className="text-xs font-black font-serif text-emerald-800 dark:text-emerald-300">
              💡 भावार्थ / सार:
            </span>
            <p className="text-xs font-serif leading-relaxed opacity-90">
              {activeBhajan.bhavarth[language] || activeBhajan.bhavarth.hi}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 opacity-50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="भजन शीर्षक या राग खोजें..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-serif outline-none"
              style={{ backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((b) => (
              <div
                key={b.id}
                onClick={() => setActiveBhajan(b)}
                className="p-4 rounded-2xl border-2 cursor-pointer transition hover:scale-[1.01] space-y-2 shadow-xs"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300">
                    {b.raag.hi} • {b.taal.hi}
                  </span>
                  <Sparkles className="w-4 h-4 text-amber-600" />
                </div>
                <h3 className="text-sm font-black font-serif" style={{ color: theme.sacredMaroon }}>
                  {b.title[language] || b.title.hi}
                </h3>
                <p className="text-xs font-serif opacity-80 line-clamp-1 italic">
                  {b.tek[language] || b.tek.hi}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
