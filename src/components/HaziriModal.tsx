import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, CheckCircle2, Flame, Award, Calendar, Share2, RotateCcw } from 'lucide-react';
import { Language } from '../types';
import { sacredHaptics } from '../services/haptics';
import { HaziriState, resetAllHaziri, resetTodayHaziri } from '../services/haziriStore';

interface HaziriModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  haziriState: HaziriState;
  onTriggerFlowerShower: () => void;
  isTodayMarked?: boolean;
  onMarkNitnemHaziri?: () => void;
}

export const HaziriModal: React.FC<HaziriModalProps> = ({
  isOpen,
  onClose,
  language,
  haziriState,
  onTriggerFlowerShower,
  isTodayMarked,
  onMarkNitnemHaziri,
}) => {
  const [showResetOptions, setShowResetOptions] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const effectiveTodayMarked =
    isTodayMarked !== undefined ? isTodayMarked : haziriState.isTodayMarked;

  const todayFormatted = new Date().toLocaleDateString(
    language === 'hi' ? 'hi-IN' : language === 'pb' ? 'pa-IN' : 'en-US',
    {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
  );

  const handleShare = () => {
    sacredHaptics.lightTap();
    const shareText = (language === 'pb'
      ? `🙏 ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ! ਅੱਜ ਦੀ ਸਾਧਨਾ ਹਾਜ਼ਰੀ ਦਰਜ ਹੋ ਗਈ ਹੈ।\n🔥 ਅਖੰਡ ਸਟ੍ਰੀਕ: ${haziriState.currentStreak} ਦਿਨ\n📅 ਤਾਰੀਖ: ${todayFormatted}\nਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਕੀ ਜੈ!`
      : language === 'en'
      ? `🙏 Saheb Bandagi Saheb! Today's Sadhana Check-in completed.\n🔥 Streak: ${haziriState.currentStreak} Days\n📅 Date: ${todayFormatted}\nGlory to Satguru Kabir Saheb!`
      : `🙏 साहेब बंदगी साहेब! आज की पावन साधना हाजिरी सफलतापूर्वक दर्ज हो गई है।\n🔥 अखंड स्ट्रीक: ${haziriState.currentStreak} दिन\n📅 दिनांक: ${todayFormatted}\nजय बन्दीछोड़ सतगुरु कबीर साहेब!`) +
      `\n\n🌹 ।। सत्यनाम ।। 🌹 — Saheb World (सतगुरु कबीर स्वाध्याय)\n।। साहेब बंदगी साहेब ।। 🙏`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: 'Daily Sadhana Haziri',
        text: shareText,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(shareText);
    }
  };

  const handleResetToday = () => {
    sacredHaptics.mediumTap();
    resetTodayHaziri();
    setShowResetOptions(false);
    setResetMessage(
      language === 'pb'
        ? '✓ ਅੱਜ ਦੀ ਹਾਜ਼ਰੀ ਰੀਸੈੱਟ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ।'
        : language === 'en'
        ? "✓ Today's Haziri has been reset."
        : '✓ आज की हाज़िरी सफलतापूर्वक रीसेट कर दी गई है।'
    );
    window.setTimeout(() => setResetMessage(null), 3500);
  };

  const handleResetAll = () => {
    sacredHaptics.mediumTap();
    resetAllHaziri();
    setShowResetOptions(false);
    setResetMessage(
      language === 'pb'
        ? '✓ ਨਿੱਤ ਸਾਧਨਾ ਹਾਜ਼ਰੀ ਤੇ ਸਟ੍ਰੀਕ 0 ਉੱਤੇ ਰੀਸੈੱਟ ਹੋ ਗਈ ਹੈ।'
        : language === 'en'
        ? '✓ Full Sadhana Haziri & streak reset to 0.'
        : '✓ नित्य साधना हाज़िरी व स्ट्रीक शून्य (0) पर रीसेट हो गई है।'
    );
    window.setTimeout(() => setResetMessage(null), 3500);
  };

  const modalContent = (
    <div
      className="saheb-modal-backdrop bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="saheb-modal-dialog relative shadow-2xl border-2 border-amber-500/60 bg-gradient-to-b from-amber-950 via-neutral-900 to-neutral-950 text-white text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Pinned Header with Close button */}
        <div className="p-3 border-b border-amber-500/20 flex items-center justify-between shrink-0 relative bg-black/20">
          <span className="text-xs font-serif font-bold text-amber-300">
            {language === 'pb' ? 'ਨਿੱਤ ਸਾਧਨਾ ਹਾਜ਼ਰੀ' : language === 'en' ? 'Daily Attendance' : 'नित्य साधना हाज़िरी'}
          </span>
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-amber-500/30 flex items-center justify-center text-amber-200 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Middle Content */}
        <div className="saheb-modal-body space-y-2.5 sm:space-y-3">
          {/* Sacred Icon with Compact Top Spacing */}
          <div className="relative mx-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 p-0.5 shadow-xl flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-neutral-950 flex items-center justify-center">
              <CheckCircle2 className={`w-7 h-7 sm:w-8 sm:h-8 ${effectiveTodayMarked ? 'text-amber-400 animate-pulse' : 'text-amber-300/60'}`} />
            </div>
            {effectiveTodayMarked && (
              <div className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[10px] font-bold shadow-md">
                ✓
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 font-serif block">
              ॥ साहेब बंदगी साहेब ॥
            </span>
            <h3 className="font-serif font-black text-lg sm:text-xl text-amber-100 leading-snug">
              {effectiveTodayMarked
                ? (language === 'pb' ? 'ਅੱਜ ਦੀ ਸਾਧਨਾ ਹਾਜ਼ਰੀ ਦਰਜ ਹੋਈ!' : language === 'en' ? 'Today\'s Sadhana Check-in Verified!' : 'आज की साधना हाजिरी दर्ज हुई!')
                : (language === 'pb' ? 'ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਸੰਕਲਪ' : language === 'en' ? 'Daily Sadhana Haziri Sankalp' : 'नित्य साधना हाज़िरी संकल्प')}
            </h3>
            <p className="text-[11px] sm:text-xs text-amber-200/80 font-serif leading-snug">
              {effectiveTodayMarked
                ? (language === 'pb'
                  ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਤੁਹਾਡਾ ਨਿੱਤ ਨਿਯਮ ਸਵੀਕਾਰ ਹੋਇਆ।'
                  : language === 'en'
                  ? 'Your daily spiritual contemplation has been recorded in the presence of Satguru Kabir Saheb.'
                  : 'सतगुरु कबीर साहेब के पावन चरणों में आपका नित्य स्वाध्याय व सिमरन नियम स्वीकार हुआ।')
                : (language === 'pb'
                  ? 'ਅੱਜ ਦਾ ਪਾਠ ਪੂਰਾ ਕਰਕੇ ਆਪਣੀ ਪਵਿੱਤਰ ਨਿੱਤ ਸਾਧਨਾ ਹਾਜ਼ਰੀ ਦਰਜ ਕਰੋ।'
                  : language === 'en'
                  ? 'Record your daily Sadhana attendance in the lotus feet of Satguru Kabir Saheb.'
                  : 'नित्य पाठ व स्वाध्याय संपन्न कर सतगुरु कबीर साहेब के पावन चरणों में अपनी आज की हाज़िरी दर्ज करें।')}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-0.5">
              <div className="flex items-center justify-center gap-1 text-amber-400 text-[11px] font-serif font-bold">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>{language === 'pb' ? 'ਅਖੰਡ ਸ੍ਰੀਕ' : language === 'en' ? 'Streak' : 'अखंड स्ट्रीक'}</span>
              </div>
              <div className="text-lg sm:text-xl font-black font-mono text-amber-200">
                {haziriState.currentStreak} <span className="text-[11px] font-serif">{language === 'pb' ? 'ਦਿਨ' : language === 'en' ? 'Days' : 'दिन'}</span>
              </div>
            </div>

            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-0.5">
              <div className="flex items-center justify-center gap-1 text-amber-400 text-[11px] font-serif font-bold">
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>{language === 'pb' ? 'ਕੁੱਲ ਹਾਜ਼ਰੀ' : language === 'en' ? 'Total Days' : 'कुल हाजिरी'}</span>
              </div>
              <div className="text-lg sm:text-xl font-black font-mono text-amber-200">
                {haziriState.totalDays} <span className="text-[11px] font-serif">{language === 'pb' ? 'ਦਿਨ' : language === 'en' ? 'Days' : 'दिन'}</span>
              </div>
            </div>
          </div>

          {/* Date Display */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-amber-300/90 font-serif bg-black/40 py-1.5 px-3 rounded-xl border border-amber-500/20">
            <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{todayFormatted}</span>
          </div>

          {/* Kabir Bani Blessing Quote */}
          <div className="p-2.5 rounded-2xl bg-gradient-to-r from-amber-900/40 via-amber-800/30 to-amber-900/40 border border-amber-400/30 text-amber-100 font-serif italic text-[11px] sm:text-xs leading-snug">
            "नित प्रति नेम धर्म जो राखै। सोई साधू अमृत रस चाखै॥"
            <div className="text-[10px] text-amber-300 font-normal not-italic mt-0.5">
              — {language === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਗਰ' : language === 'en' ? 'Satguru Kabir Sagar' : 'सतगुरु कबीर सागर'}
            </div>
          </div>

          {resetMessage && (
            <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-serif font-bold animate-fadeIn">
              {resetMessage}
            </div>
          )}

          {/* Reset Haziri Control */}
          {!showResetOptions ? (
            <div className="pt-0.5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setShowResetOptions(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-amber-500/25 hover:border-rose-400/50 text-[11px] font-serif font-bold text-amber-200/85 hover:text-rose-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>
                  {language === 'pb'
                    ? 'ਹਾਜ਼ਰੀ ਰੀਸੈੱਟ ਕਰੋ'
                    : language === 'en'
                    ? 'Reset Haziri'
                    : 'हाज़िरी रीसेट करें'}
                </span>
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-rose-950/50 border border-rose-400/40 space-y-2 text-center animate-fadeIn">
              <p className="text-[11px] font-serif font-bold text-rose-200">
                {language === 'pb'
                  ? 'ਕੀ ਤੁਸੀਂ ਨਿੱਤ ਸਾਧਨਾ ਹਾਜ਼ਰੀ ਰੀਸੈੱਟ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?'
                  : language === 'en'
                  ? 'Choose what you would like to reset:'
                  : 'कृपया रीसेट करने का विकल्प चुनें:'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {haziriState.isTodayMarked && (
                  <button
                    type="button"
                    onClick={handleResetToday}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600/80 hover:bg-amber-500 text-white text-[11px] font-serif font-bold cursor-pointer transition"
                  >
                    {language === 'pb'
                      ? 'ਅੱਜ ਦੀ ਹਾਜ਼ਰੀ ਹਟਾਓ'
                      : language === 'en'
                      ? 'Reset Today Only'
                      : 'केवल आज की हाज़िरी हटाएं'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-serif font-bold cursor-pointer transition"
                >
                  {language === 'pb'
                    ? 'ਪੂਰੀ ਸਟ੍ਰੀਕ 0 ਕਰੋ'
                    : language === 'en'
                    ? 'Reset Full Streak (0)'
                    : 'संपूर्ण स्ट्रीक शून्य (0) करें'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetOptions(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 text-[11px] font-serif font-bold cursor-pointer transition"
                >
                  {language === 'pb' ? 'ਰੱਦ ਕਰੋ' : language === 'en' ? 'Cancel' : 'रद्द करें'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Pinned Footer Action Buttons */}
        <div className="p-4 border-t border-amber-500/20 bg-neutral-950/90 flex flex-col gap-2 shrink-0">
          {!effectiveTodayMarked && onMarkNitnemHaziri && (
            <button
              type="button"
              onClick={() => {
                sacredHaptics.petalShower();
                onMarkNitnemHaziri();
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-100 shrink-0" />
              <span>
                {language === 'pb'
                  ? 'ਅੱਜ ਦੀ ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਦਰਜ ਕਰੋ ✓'
                  : language === 'en'
                  ? 'Mark Today\'s Nitnem Haziri ✓'
                  : 'आज की हाज़िरी दर्ज करें ✓'}
              </span>
            </button>
          )}
          <div className="flex flex-row gap-2">
            <button
              type="button"
              onClick={() => {
                sacredHaptics.petalShower();
                onTriggerFlowerShower();
              }}
              className="flex-1 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg transition active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-200 animate-spin-slow shrink-0" />
              <span>{language === 'pb' ? 'ਫੁੱਲ ਵਰਖਾ ਕਰੋ' : language === 'en' ? 'Flower Shower' : 'पुष्प वर्षा करें'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-400/40 text-amber-200 font-serif font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer shrink-0"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'pb' ? 'ਸਾਂਝਾ ਕਰੋ' : language === 'en' ? 'Share' : 'साझा करें'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
