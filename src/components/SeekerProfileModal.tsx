import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Cloud, Flame, Clock, Award, RefreshCw, LogOut, UserCheck, Sparkles } from 'lucide-react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { auth } from '../lib/firebase';
import {
  SeekerSadhanaProfile,
  computeSeekerBadge,
  readLocalSadhanaStats,
  signInWithGoogleSmart,
  signOutSeeker,
  syncSeekerProfileToCloud,
} from '../services/seekerProfileService';

interface SeekerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const SeekerProfileModal: React.FC<SeekerProfileModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const [user, setUser] = useState<User | null>(() => auth?.currentUser || null);
  const [profile, setProfile] = useState<SeekerSadhanaProfile | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u && isOpen) {
        syncSeekerProfileToCloud(u)
          .then((res) => {
            if (res) setProfile(res);
          })
          .catch(() => {});
      }
    });
    return () => unsub();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setNotice(null);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    if (auth?.currentUser) {
      setIsBusy(true);
      syncSeekerProfileToCloud(auth.currentUser)
        .then((res) => {
          if (res) setProfile(res);
        })
        .finally(() => setIsBusy(false));
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const localStats = readLocalSadhanaStats();
  const displayStreak = profile?.streak ?? localStats.streak;
  const displayMinutes = profile?.dailyMinutes ?? localStats.dailyMinutes;
  const displayTotalDays = profile?.totalDays ?? localStats.totalDays;
  const activeBadge = computeSeekerBadge(displayStreak, displayMinutes, displayTotalDays);

  const handleGoogleSignIn = async () => {
    setIsBusy(true);
    setNotice(null);
    const res = await signInWithGoogleSmart('seeker');
    if (res.redirected) {
      setNotice(
        language === 'pb'
          ? 'Google ਸਾਈਨ-ਇਨ ਲਈ ਰੀਡਾਇਰੈਕਟ ਹੋ ਰਿਹਾ ਹੈ...'
          : language === 'en'
          ? 'Redirecting to Google Sign-In...'
          : 'Google साइन-इन के लिए आगे बढ़ रहे हैं...'
      );
      return;
    }
    if (res.user) {
      const synced = await syncSeekerProfileToCloud(res.user);
      if (synced) setProfile(synced);
      setNotice(
        language === 'pb'
          ? '✓ ਤੁਹਾਡੀ ਸਾਧਨਾ ਪ੍ਰੋਫ਼ਾਈਲ ਕਲਾਉਡ ਨਾਲ ਸੁਰੱਖਿਅਤ ਸਿੰਕ ਹੋ ਗਈ!'
          : language === 'en'
          ? '✓ Your Sadhana profile is now synced with cloud!'
          : '✓ आपकी साधना प्रोफ़ाइल सफलतापूर्वक क्लाउड से जुड़ गई!'
      );
    } else if (res.error) {
      setNotice(
        language === 'pb'
          ? `ਸੂਚਨਾ: ${res.error}`
          : language === 'en'
          ? `Notice: ${res.error}`
          : `सूचना: ${res.error}`
      );
    }
    setIsBusy(false);
  };

  const handleManualSync = async () => {
    if (!user) return;
    setIsBusy(true);
    setNotice(null);
    const synced = await syncSeekerProfileToCloud(user);
    if (synced) setProfile(synced);
    setNotice(
      language === 'pb'
        ? '✓ ਸਾਧਨਾ ਸਟ੍ਰੀਕ, ਮਿੰਟ ਅਤੇ ਬੈਜ ਕਲਾਉਡ ਵਿੱਚ ਅਪਡੇਟ हो गए!'
        : language === 'en'
        ? '✓ Sadhana Streak, Daily Minutes & Badges synced!'
        : '✓ साधना स्ट्रीक, दैनिक मिनट व पावन बैज क्लाउड में सिंक हो गए!'
    );
    setIsBusy(false);
  };

  const handleSignOut = async () => {
    setIsBusy(true);
    await signOutSeeker();
    setProfile(null);
    setUser(null);
    setNotice(
      language === 'pb'
        ? 'ਤੁਸੀਂ ਸੁਰੱਖਿਅਤ ਲੌਗ-ਆਉਟ ਹੋ ਗਏ ਹੋ।'
        : language === 'en'
        ? 'Signed out safely. Local data stays preserved.'
        : 'आप सुरक्षित साइन-आउट हो गए हैं (आपका स्थानीय डेटा पूर्णतः सुरक्षित है)।'
    );
    setIsBusy(false);
  };

  const modalContent = (
 <div className="saheb-modal-backdrop saheb-modal-top animate-fade-in" onClick={onClose}>
 <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="saheb-modal-dialog border-2 shadow-2xl max-w-md"
      >
        {/* Header */}
 <div
          style={{
            backgroundColor: theme.buttonPrimaryBg,
            color: theme.buttonPrimaryText,
            borderColor: theme.accentGold,
          }}
          className="px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0"
        >
 <div className="flex items-center gap-2 min-w-0">
 <UserCheck className="w-5 h-5 shrink-0" />
 <div className="min-w-0">
 <h2 className="font-serif font-black text-base sm:text-lg truncate">
                {language === 'pb'
                  ? 'ਸਾਧਕ ਪ੍ਰੋਫ਼ਾਈਲ ਤੇ ਕਲਾਉਡ ਸਿੰਕ'
                  : language === 'en'
                  ? 'Seeker Profile & Cloud Sync'
                  : 'साधक प्रोफ़ाइल व क्लाउड सिंक'}
 </h2>
 </div>
 </div>
 <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-black/15 transition cursor-pointer shrink-0"
            aria-label="Close"
          >
 <X className="w-5 h-5" />
 </button>
 </div>

        {/* Body */}
 <div className="saheb-modal-body space-y-4">
          {notice && (
 <div
              className={`p-3 rounded-xl border text-xs font-bold text-center font-serif ${
                isDarkMode
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-emerald-50 border-emerald-400 text-emerald-950'
              }`}
            >
              {notice}
 </div>
          )}

          {/* Signed-in Banner or Guest Sign-in Prompt */}
          {user ? (
 <div
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              className="p-3.5 rounded-2xl border flex items-center gap-3"
            >
              {user.photoURL ? (
 <img
                  src={user.photoURL}
                  alt={user.displayName || 'Seeker'}
                  className="w-12 h-12 rounded-full border-2 border-amber-500 object-cover shrink-0"
                />
              ) : (
 <div className="w-12 h-12 rounded-full border-2 border-amber-500 bg-amber-500/20 flex items-center justify-center text-lg font-black shrink-0">
                  {activeBadge.emoji}
 </div>
              )}
 <div className="min-w-0 flex-1">
 <p className="font-serif font-black text-sm sm:text-base truncate" style={{ color: theme.sacredMaroon }}>
                  {user.displayName || 'साधक'}
 </p>
 <p className="text-xs opacity-75 truncate">{user.email}</p>
 <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold font-serif text-emerald-700 dark:text-emerald-300">
 <Cloud className="w-3 h-3" />
 <span>
                    {language === 'pb' ? 'ਕਲਾਉਡ ਸਿੰਕ ਚਾਲੂ' : language === 'en' ? 'Cloud Sync Active' : 'क्लाउड सिंक सक्रिय'}
 </span>
 </span>
 </div>
 </div>
          ) : (
 <div
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              className="p-4 rounded-2xl border text-center space-y-3"
            >
 <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-2xl">
                
 </div>
 <p className="text-xs sm:text-sm font-serif leading-relaxed opacity-90">
                {language === 'pb'
                  ? 'ਆਪਣੀ ਸਾਧਨਾ ਸਟ੍ਰੀਕ, ਰੋਜ਼ਾਨਾ ਮਿੰਟ ਅਤੇ ਬੈਜ (ਜਿਗਿਆਸੂ → ਸਾਧਕ → ਹੰਸ) ਨੂੰ ਫ਼ੋਨ ਬਦਲਣ ਤੇ ਵੀ ਸੁਰੱਖਿਅਤ ਰੱਖਣ ਲਈ Google ਨਾਲ ਸਾਈਨ-ਇਨ ਕਰੋ।'
                  : language === 'en'
                  ? 'Sign in with Google to safely sync your Sadhana Streak, Daily Minutes, and Badges (Jigyasa -> Sadhak -> Hans) across devices.'
                  : 'अपनी साधना स्ट्रीक, दैनिक मिनट व पावन बैज (जिज्ञासु → साधक → हंस) को सभी डिवाइस पर सुरक्षित रखने हेतु Google से साइन-इन करें।'}
 </p>
 <button
                type="button"
                disabled={isBusy}
                onClick={handleGoogleSignIn}
                style={{
                  backgroundColor: theme.buttonPrimaryBg,
                  color: theme.buttonPrimaryText,
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold font-serif transition cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:opacity-95 disabled:opacity-50"
              >
 <Cloud className="w-4 h-4 shrink-0" />
 <span>
                  {isBusy
                    ? language === 'pb'
                      ? 'ਜੁੜ ਰਿਹਾ ਹੈ...'
                      : language === 'en'
                      ? 'Signing in...'
                      : 'साइन-इन हो रहा है...'
                    : language === 'pb'
                    ? 'Google ਨਾਲ ਸਾਈਨ-ਇਨ ਕਰੋ'
                    : language === 'en'
                    ? 'Sign in with Google'
                    : 'Google से साइन-इन करें'}
 </span>
 </button>
 </div>
          )}

          {/* Live Sadhana Metrics Preview */}
 <div className="grid grid-cols-3 gap-2">
 <div
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              className="p-2.5 rounded-xl border text-center"
            >
 <Flame className="w-4 h-4 text-amber-600 mx-auto mb-1" />
 <div className="text-base sm:text-lg font-black font-serif" style={{ color: theme.sacredMaroon }}>
                {displayStreak}
 </div>
 <div className="text-[11px] font-serif opacity-75">
                {language === 'pb' ? 'ਦਿਨ ਸਟ੍ਰੀਕ' : language === 'en' ? 'Day Streak' : 'दिन स्ट्रीक'}
 </div>
 </div>

 <div
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              className="p-2.5 rounded-xl border text-center"
            >
 <Clock className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
 <div className="text-base sm:text-lg font-black font-serif" style={{ color: theme.sacredMaroon }}>
                {displayMinutes}
 </div>
 <div className="text-[11px] font-serif opacity-75">
                {language === 'pb' ? 'ਅੱਜ ਦੇ ਮਿੰਟ' : language === 'en' ? 'Daily Mins' : 'आज के मिनट'}
 </div>
 </div>

 <div
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              className="p-2.5 rounded-xl border text-center"
            >
 <Award className="w-4 h-4 text-amber-500 mx-auto mb-1" />
 <div className="text-sm sm:text-base font-black font-serif" style={{ color: theme.sacredMaroon }}>
                {activeBadge.emoji} {activeBadge[language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi']}
 </div>
 <div className="text-[11px] font-serif opacity-75">
                {language === 'pb' ? 'ਪਾਵਨ ਪਦਵੀ' : language === 'en' ? 'Badge' : 'साधक पद'}
 </div>
 </div>
 </div>

          {/* Badge Tier Guide */}
 <div
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            className="p-3 rounded-xl border space-y-1.5 text-xs font-serif"
          >
 <div className="flex items-center gap-1.5 font-bold" style={{ color: theme.sacredMaroon }}>
 <Sparkles className="w-3.5 h-3.5 text-amber-600" />
 <span>
                {language === 'pb'
                  ? 'ਸਾਧਨਾ ਬੈਜ ਪੱਧਰ:'
                  : language === 'en'
                  ? 'Seeker Badge Milestones:'
                  : 'साधना पद (Badges) क्रम:'}
 </span>
 </div>
 <div className="flex items-center justify-between gap-1 text-[11px] pt-1">
 <span className={`px-2 py-1 rounded-lg border ${activeBadge.level === 'jigyasa' ? 'border-amber-500 bg-amber-500/15 font-bold' : 'border-transparent opacity-70'}`}>
                {language === 'pb' ? 'ਜਿਗਿਆਸੂ' : language === 'en' ? 'Jigyasa' : 'जिज्ञासु'}
 </span>
 <span className="opacity-40">→</span>
 <span className={`px-2 py-1 rounded-lg border ${activeBadge.level === 'sadhak' ? 'border-amber-500 bg-amber-500/15 font-bold' : 'border-transparent opacity-70'}`}>
                🪔 {language === 'pb' ? 'ਸਾਧਕ (7+ दिन)' : language === 'en' ? 'Sadhak (7d+)' : 'साधक (7+ दिन)'}
 </span>
 <span className="opacity-40">→</span>
 <span className={`px-2 py-1 rounded-lg border ${activeBadge.level === 'hans' ? 'border-amber-500 bg-amber-500/15 font-bold' : 'border-transparent opacity-70'}`}>
                🦢 {language === 'pb' ? 'ਹੰਸ (30+ दिन)' : language === 'en' ? 'Hans (30d+)' : 'हंस (30+ दिन)'}
 </span>
 </div>
 </div>

          {user && (
 <div className="flex items-center gap-2 pt-1">
 <button
                type="button"
                disabled={isBusy}
                onClick={handleManualSync}
                style={{
                  backgroundColor: theme.buttonPrimaryBg,
                  color: theme.buttonPrimaryText,
                }}
                className="flex-1 min-h-[42px] py-2 px-3 rounded-xl text-xs font-bold font-serif transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
              >
 <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
 <span>
                  {language === 'pb' ? 'ਹੁਣੇ ਸਿੰਕ ਕਰੋ' : language === 'en' ? 'Sync Now' : 'अभी क्लाउड सिंक करें'}
 </span>
 </button>
 <button
                type="button"
                disabled={isBusy}
                onClick={handleSignOut}
                className="min-h-[42px] py-2 px-3 rounded-xl border border-red-500/40 text-red-700 dark:text-red-300 text-xs font-bold font-serif hover:bg-red-500/10 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
 <LogOut className="w-3.5 h-3.5" />
 <span>{language === 'pb' ? 'ਲੌਗ-ਆਉਟ' : language === 'en' ? 'Sign Out' : 'साइन-आउट'}</span>
 </button>
 </div>
          )}
 </div>
 </div>
 </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
