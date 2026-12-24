import React from 'react';
import { Palette } from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';

interface SacredDedicationCardProps {
  language: Language;
  variant?: 'home' | 'modal';
  onOpenCardMaker?: () => void;
}

const DEDICATION_COPY: Record<
  Language,
  {
    topSalutation: string;
    sectionTitle: string;
    sakhiLine1: string;
    sakhiLine2: string;
    meaningText: string;
    familyHeading: string;
    familyMessage: string;
    closingSalutation: string;
    cardMakerCta: string;
  }
> = {
  hi: {
    topSalutation: '॥ सत्यनाम ॥',
    sectionTitle: 'पावन समर्पण एवं वसुधैव कुटुम्बकम्',
    sakhiLine1: 'ना हम किया ना कर सके, ना करने योग सरीर।',
    sakhiLine2: 'जो कुछ किया साहेब किया, कहत कबीर कबीर॥',
    meaningText:
 'हे साहेब! न तो हमने कुछ किया है और न ही यह शरीर स्वयं कुछ करने योग्य है; जो कुछ भी शुभ कार्य संपन्न हुआ है, वह केवल आपकी ही असीम कृपा से हुआ है।',
    familyHeading: 'वसुधैव कुटुम्बकम् — समूचा विश्व एक परिवार है',
    familyMessage:
 "यह पावन डिजिटल प्रयास किसी एक व्यक्ति की नहीं, अपितु सतगुरु कबीर साहेब की असीम दया, परिवारजनों के स्नेह, संतों के आशीर्वाद और समस्त मानव परिवार ('वसुधैव कुटुम्बकम्') के साझा प्रेम का फल है। हमारा एकमात्र संकल्प है कि सतगुरु की निर्मल वाणी बिना किसी भेदभाव के प्रत्येक हृदय तक निःशुल्क और सहज रूप में पहुँचे।",
    closingSalutation: '।। साहेब बंदगी साहेब ।।',
    cardMakerCta: 'इस पावन साखी का कार्ड / वॉलपेपर बनाएं',
  },
  pb: {
    topSalutation: '॥ ਸਤਯਨਾਮ ॥',
    sectionTitle: 'ਪਾਵਨ ਸਮਰਪਣ ਤੇ ਵਸੁਧੈਵ ਕੁਟੁੰਬਕਮ',
    sakhiLine1: 'ਨਾ ਹਮ ਕੀਆ ਨਾ ਕਰ ਸਕੇ, ਨਾ ਕਰਨੇ ਯੋਗ ਸਰੀਰ।',
    sakhiLine2: 'ਜੋ ਕੁਛ ਕੀਆ ਸਾਹੇਬ ਕੀਆ, ਕਹਤ ਕਬੀਰ ਕਬੀਰ॥',
    meaningText:
 'ਹੇ ਸਾਹੇਬ! ਨਾ ਤਾਂ ਅਸੀਂ ਕੁਝ ਕੀਤਾ ਹੈ ਅਤੇ ਨਾ ਹੀ ਇਹ ਸਰੀਰ ਖੁਦ ਕੁਝ ਕਰਨ ਦੇ ਯੋਗ ਹੈ; ਜੋ ਕੁਝ ਵੀ ਸ਼ੁਭ ਕਾਰਜ ਸੰਪੰਨ ਹੋਇਆ ਹੈ, ਉਹ ਕੇਵਲ ਆਪ ਜੀ ਦੀ ਹੀ ਅਸੀਮ ਕਿਰਪਾ ਨਾਲ ਹੋਇਆ ਹੈ।',
    familyHeading: 'ਵਸੁਧੈਵ ਕੁਟੁੰਬਕਮ — ਸਮੁੱਚਾ ਸੰਸਾਰ ਇੱਕ ਪਰਿਵਾਰ ਹੈ',
    familyMessage:
 "ਇਹ ਪਾਵਨ ਡਿਜੀਟਲ ਉਪਰਾਲਾ ਕਿਸੇ ਇੱਕ ਵਿਅਕਤੀ ਦੀ ਨਹੀਂ, ਸਗੋਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਅਸੀਮ ਦਇਆ, ਪਰਿਵਾਰਕ ਸਨੇਹ, ਸੰਤਾਂ ਦੇ ਆਸ਼ੀਰਵਾਦ ਅਤੇ ਸਮੁੱਚੇ ਮਨੁੱਖੀ ਪਰਿਵਾਰ ('ਵਸੁਧੈਵ ਕੁਟੁੰਬਕਮ') ਦੇ ਸਾਂਝੇ ਪ੍ਰੇਮ ਦਾ ਫ਼ਲ ਹੈ। ਸਾਡਾ ਇੱਕੋ-ਇੱਕ ਸੰਕਲਪ ਹੈ ਕਿ ਸਤਗੁਰੂ ਦੀ ਨਿਰਮਲ ਬਾਣੀ ਬਿਨਾਂ ਕਿਸੇ ਭੇਦਭਾਵ ਦੇ ਹਰ ਹਿਰਦੇ ਤੱਕ ਨਿਸ਼ੁਲਕ ਅਤੇ ਸਹਿਜ ਰੂਪ ਵਿੱਚ ਪਹੁੰਚੇ।",
    closingSalutation: '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।',
    cardMakerCta: 'ਇਸ ਪਾਵਨ ਸਾਖੀ ਦਾ ਕਾਰਡ / ਵਾਲਪੇਪਰ ਬਣਾਓ',
  },
  en: {
    topSalutation: '|| Satyanaam ||',
    sectionTitle: 'Sacred Dedication & Vasudhaiva Kutumbakam',
    sakhiLine1: 'Neither did I do it nor could I; this body has no strength to act.',
    sakhiLine2: 'Whatever has been done, Saheb alone did it, says Kabir.',
    meaningText:
 'O Saheb! Neither have we accomplished anything, nor is this mortal body capable on its own; whatever auspicious work has come to fruition is solely through Your boundless grace.',
    familyHeading: 'Vasudhaiva Kutumbakam — The Whole World Is One Family',
    familyMessage:
 "This humble digital endeavor is not the work of a single individual, but the fruit of Satguru Kabir Saheb's boundless mercy, the affection of family, the blessings of saints, and the shared love of the entire human family ('Vasudhaiva Kutumbakam'). Our sole resolve is that the pure, luminous wisdom of Satguru reaches every heart freely, serenely, and without any discrimination.",
    closingSalutation: '|| Saheb Bandagi Saheb ||',
    cardMakerCta: 'Create Greeting Card / Wallpaper of This Sakhi',
  },
};

export const SacredDedicationCard: React.FC<SacredDedicationCardProps> = ({
  language,
  variant = 'home',
  onOpenCardMaker,
}) => {
  const { isDarkMode } = useAppTheme();
  const copy = DEDICATION_COPY[language] || DEDICATION_COPY.hi;
  const isModal = variant === 'modal';

  const outerBg = isDarkMode
    ? 'linear-gradient(160deg, #1E160F 0%, #261C12 52%, #1C140C 100%)'
    : 'linear-gradient(160deg, #FFFDF7 0%, #FCF6E6 55%, #F8EED6 100%)';

  const outerBorder = isDarkMode ? '#C28A2B' : '#B47B1B';
  const innerBorder = isDarkMode ? 'rgba(217, 159, 56, 0.36)' : 'rgba(124, 29, 0, 0.24)';
  const maroonText = isDarkMode ? '#FDE68A' : '#6B1D1D';
  const goldAccent = isDarkMode ? '#F59E0B' : '#9A5B06';
  const bodyText = isDarkMode ? '#F3E8D6' : '#3E2716';
  const mutedText = isDarkMode ? '#D6C2A3' : '#6A472C';
  const sakhiFrameBg = isDarkMode ? 'rgba(18, 13, 8, 0.65)' : 'rgba(255, 253, 247, 0.88)';

  return (
 <section
      id={isModal ? 'modal-sacred-dedication-card' : 'home-sacred-dedication-footer-card'}
      aria-label={copy.sectionTitle}
      style={{
        background: outerBg,
        borderColor: outerBorder,
        color: bodyText,
      }}
      className={`rounded-3xl border-2 shadow-lg relative overflow-hidden transition-colors ${
        isModal ? 'p-3 sm:p-4 mt-4' : 'p-4 sm:p-6'
      }`}
    >
      {/* Inner double maroon-and-gold parchment frame */}
 <div
        style={{ borderColor: innerBorder }}
        className={`relative rounded-2xl border text-center ${
          isModal ? 'px-4 py-5 sm:px-6 sm:py-6 space-y-4' : 'px-5 py-6 sm:px-10 sm:py-8 space-y-5'
        }`}
      >
        {/* Subtle ornamental corner flourishes */}
 <span
          aria-hidden="true"
          style={{ borderColor: outerBorder }}
          className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 rounded-tl-sm opacity-75"
        />
 <span
          aria-hidden="true"
          style={{ borderColor: outerBorder }}
          className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 rounded-tr-sm opacity-75"
        />
 <span
          aria-hidden="true"
          style={{ borderColor: outerBorder }}
          className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 rounded-bl-sm opacity-75"
        />
 <span
          aria-hidden="true"
          style={{ borderColor: outerBorder }}
          className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 rounded-br-sm opacity-75"
        />

        {/* Top Section Title */}
        <div className="space-y-1.5 flex flex-col items-center">
          <div className="flex items-center justify-center gap-2.5 w-full max-w-xs">
            <span className="h-[1.5px] flex-1 rounded-full bg-gradient-to-r from-transparent to-amber-600/80" />
            <span className="text-[11px] font-serif font-bold tracking-widest uppercase" style={{ color: goldAccent }}>
              Saheb World
            </span>
            <span className="h-[1.5px] flex-1 rounded-full bg-gradient-to-l from-transparent to-amber-600/80" />
          </div>
          <h3
            style={{ color: goldAccent }}
            className={`font-serif font-bold tracking-normal leading-[1.7] py-0.5 text-balance ${
              isModal ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            }`}
          >
            {copy.sectionTitle}
          </h3>
        </div>

        {/* Featured Two-Line Dedication Sakhi in Royal Parchment Frame */}
 <div
          style={{
            backgroundColor: sakhiFrameBg,
            borderColor: isDarkMode ? 'rgba(245, 158, 11, 0.35)' : 'rgba(180, 123, 27, 0.35)',
          }}
          className="max-w-2xl mx-auto rounded-2xl border px-4 py-4 sm:px-6 sm:py-5 space-y-3"
        >
 <blockquote
            style={{ color: maroonText }}
            className={`font-serif font-black leading-relaxed whitespace-pre-line ${
              isModal ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            }`}
          >
 <span className="block">{copy.sakhiLine1}</span>
 <span className="block mt-1">{copy.sakhiLine2}</span>
 </blockquote>

 <div
            aria-hidden="true"
            style={{ backgroundColor: innerBorder }}
            className="w-24 h-px mx-auto"
          />

 <p
            style={{ color: mutedText }}
            className="text-xs sm:text-sm font-serif italic leading-relaxed max-w-xl mx-auto"
          >
            {copy.meaningText}
 </p>
 </div>

        {/* Vasudhaiva Kutumbakam & Collective Service Note */}
 <div className="max-w-2xl mx-auto space-y-2 pt-1">
 <h4
            style={{ color: maroonText }}
            className="text-sm sm:text-base font-serif font-black tracking-tight"
          >
            {copy.familyHeading}
 </h4>
 <p
            style={{ color: bodyText }}
            className="text-xs sm:text-[0.9375rem] font-serif leading-relaxed opacity-95"
          >
            {copy.familyMessage}
 </p>
 </div>

        {/* Closing Salutation & Optional Card Maker Action */}
 <div
          style={{ borderColor: innerBorder }}
          className="pt-3 border-t max-w-xl mx-auto flex flex-col items-center gap-3 w-full"
        >
 <SahebBandagiFooter language={language} size="md" color={maroonText} />

          {!isModal && onOpenCardMaker && (
 <button
              type="button"
              id="dedication-open-card-maker-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                onOpenCardMaker();
              }}
              style={{
                backgroundColor: isDarkMode ? '#7C2D12' : '#6B1D1D',
                color: '#FFFDF7',
                borderColor: outerBorder,
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl border text-xs font-serif font-bold inline-flex items-center gap-2 shadow-xs hover:opacity-95 active:scale-95 transition cursor-pointer"
            >
 <Palette className="w-3.5 h-3.5 text-amber-300 shrink-0" />
 <span>{copy.cardMakerCta}</span>
 </button>
          )}
 </div>
 </div>
 </section>
  );
};
