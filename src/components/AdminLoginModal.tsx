import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, KeyRound, LogOut, Database, Cloud, CheckCircle2, RotateCcw } from 'lucide-react';
import { useAppTheme } from '../theme/ThemeContext';
import { Language } from '../types';
import {
  isAdminAuthenticated,
  setAdminAuthenticated,
  verifyAdminPin,
  isFirebaseAdminVerified,
  AUTHORIZED_ADMIN_EMAIL,
  setCustomAdminPin,
  resetCustomAdminPin,
  hasCustomAdminPin,
  isAdminInjectorBuildEnabled,
} from '../services/adminAuth';
import { OPEN_ADMIN_INJECTOR_EVENT } from '../services/adminSlotInjectorStore';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { signInWithGoogleSmart } from '../services/seekerProfileService';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenSettings?: () => void;
}

const PIN_ATTEMPTS_KEY = 'sahebworld_admin_pin_attempts';
const PIN_LOCK_UNTIL_KEY = 'sahebworld_admin_pin_lock_until';
const MAX_PIN_ATTEMPTS = 3;
const PIN_LOCK_DURATION_MS = 60_000;

function readLockRemainingSeconds(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const until = Number(localStorage.getItem(PIN_LOCK_UNTIL_KEY) || '0') || 0;
    if (until <= Date.now()) {
      if (until > 0) {
        localStorage.removeItem(PIN_LOCK_UNTIL_KEY);
        localStorage.removeItem(PIN_ATTEMPTS_KEY);
      }
      return 0;
    }
    return Math.ceil((until - Date.now()) / 1000);
  } catch {
    return 0;
  }
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminAuthenticated());
  const [passkeyInput, setPasskeyInput] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [lockRemainingSec, setLockRemainingSec] = useState<number>(() => readLockRemainingSeconds());

  // Set / Reset PIN UI state
  const [showPinSetup, setShowPinSetup] = useState<boolean>(false);
  const [recoveryInput, setRecoveryInput] = useState<string>('');
  const [newPinInput, setNewPinInput] = useState<string>('');
  const [confirmPinInput, setConfirmPinInput] = useState<string>('');
  const [customPinSaved, setCustomPinSaved] = useState<boolean>(() => hasCustomAdminPin());

  useEffect(() => {
    if (!isOpen) return;
    setLockRemainingSec(readLockRemainingSeconds());
    const timer = window.setInterval(() => {
      setLockRemainingSec(readLockRemainingSeconds());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    const syncAuth = () => {
      setIsAdmin(isAdminAuthenticated());
      setCustomPinSaved(hasCustomAdminPin());
    };
    syncAuth();
    window.addEventListener('sahebworld:admin-auth-change', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('sahebworld:admin-auth-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setPasskeyInput('');
      setStatusNotice(null);
      setIsSigningIn(false);
      setShowPinSetup(false);
      setRecoveryInput('');
      setNewPinInput('');
      setConfirmPinInput('');
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setStatusNotice(null);
    try {
      const res = await signInWithGoogleSmart('admin');
      if (res.redirected) {
        setStatusNotice('Google व्यवस्थापक साइन-इन के लिए आगे बढ़ रहे हैं...');
        return;
      }
      if (res.error) {
        setStatusNotice(`साइन-इन सूचना: ${res.error}`);
        return;
      }
      const email = res.user?.email?.toLowerCase().trim();
      if (email === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
        setAdminAuthenticated(true);
        setIsAdmin(true);
        setStatusNotice('✓ Google व्यवस्थापक साइन-इन सफल!');
      } else if (email) {
        setStatusNotice(`⚠️ ईमेल (${email}) अधिकृत व्यवस्थापक खाते से भिन्न है।`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatusNotice(`साइन-इन सूचना: ${msg}`);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handlePasskeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const remaining = readLockRemainingSeconds();
    if (remaining > 0) {
      setLockRemainingSec(remaining);
      setStatusNotice(
        language === 'pb'
          ? `🔒 3 ਗਲਤ ਕੋਸ਼ਿਸ਼ਾਂ ਕਾਰਨ ਪਿੰਨ ${remaining} ਸਕਿੰਟ ਲਈ ਲਾਕ ਹੈ।`
          : language === 'en'
          ? `🔒 Too many wrong attempts. Locked for ${remaining}s.`
          : `🔒 3 गलत प्रयासों के कारण पिन ${remaining} सेकंड के लिए लॉक है।`
      );
      return;
    }

    if (verifyAdminPin(passkeyInput)) {
      try {
        localStorage.removeItem(PIN_ATTEMPTS_KEY);
        localStorage.removeItem(PIN_LOCK_UNTIL_KEY);
      } catch {}
      setLockRemainingSec(0);
      setIsAdmin(true);
      setPasskeyInput('');
      setStatusNotice(
        language === 'pb'
          ? '✓ ਪ੍ਰਮਾਣੀਕਰਨ ਸਫਲ!'
          : language === 'en'
          ? '✓ Administrator verified!'
          : '✓ प्रमाणीकरण सफल!'
      );
      setTimeout(() => {
        setStatusNotice(null);
        onClose();
        if (isAdminInjectorBuildEnabled()) {
          window.dispatchEvent(new CustomEvent(OPEN_ADMIN_INJECTOR_EVENT));
        }
      }, 350);
    } else {
      let nextAttempts = 1;
      try {
        nextAttempts = (Number(localStorage.getItem(PIN_ATTEMPTS_KEY) || '0') || 0) + 1;
        if (nextAttempts >= MAX_PIN_ATTEMPTS) {
          const until = Date.now() + PIN_LOCK_DURATION_MS;
          localStorage.setItem(PIN_LOCK_UNTIL_KEY, String(until));
          localStorage.setItem(PIN_ATTEMPTS_KEY, String(nextAttempts));
          setLockRemainingSec(60);
          setPasskeyInput('');
          setStatusNotice(
            language === 'pb'
              ? '🔒 3 ਗਲਤ ਪਿੰਨ! ਸੁਰੱਖਿਆ ਲਈ 60 ਸਕਿੰਟ ਲਈ ਲਾਕ ਕੀਤਾ ਗਿਆ।'
              : language === 'en'
              ? '🔒 3 wrong attempts! Auto-locked for 60 seconds.'
              : '🔒 3 गलत प्रयास! सुरक्षा के लिए 60 सेकंड हेतु ऑटो-लॉक।'
          );
          return;
        }
        localStorage.setItem(PIN_ATTEMPTS_KEY, String(nextAttempts));
      } catch {}
      const left = Math.max(0, MAX_PIN_ATTEMPTS - nextAttempts);
      setStatusNotice(
        language === 'pb'
          ? `✗ ਅਯੋਗ ਪਿੰਨ। (${left} ਕੋਸ਼ਿਸ਼ਾਂ ਬਾਕੀ)`
          : language === 'en'
          ? `✗ Invalid PIN. (${left} attempts remaining)`
          : `✗ अमान्य पिन। (${left} प्रयास शेष)`
      );
      setTimeout(() => setStatusNotice(null), 4000);
    }
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNotice(null);
    if (newPinInput.trim().length < 4) {
      setStatusNotice('✗ नया एडमिन पिन कम से कम ४ अंकों का होना चाहिए।');
      return;
    }
    if (confirmPinInput && newPinInput.trim() !== confirmPinInput.trim()) {
      setStatusNotice('✗ दोनों पिन मेल नहीं खा रहे हैं।');
      return;
    }
    const res = setCustomAdminPin(newPinInput, recoveryInput);
    if (res.ok) {
      setIsAdmin(true);
      setCustomPinSaved(true);
      setNewPinInput('');
      setConfirmPinInput('');
      setRecoveryInput('');
      setShowPinSetup(false);
      setStatusNotice('✓ नया कस्टम एडमिन पिन सहेजा गया और सत्र अनलॉक हो गया!');
      setTimeout(() => setStatusNotice(null), 3500);
    } else {
      setStatusNotice(`✗ ${res.error || 'पिन सेट नहीं हो सका।'}`);
    }
  };

  const handleResetToDefaultPin = () => {
    setStatusNotice(null);
    const res = resetCustomAdminPin(recoveryInput);
    if (res.ok) {
      setIsAdmin(true);
      setCustomPinSaved(false);
      setNewPinInput('');
      setConfirmPinInput('');
      setRecoveryInput('');
      setShowPinSetup(false);
      setStatusNotice('✓ एडमिन पिन डिफ़ॉल्ट मास्टर पिन पर रीसेट हो गया!');
      setTimeout(() => setStatusNotice(null), 3500);
    } else {
      setStatusNotice(`✗ ${res.error || 'पिन रीसेट नहीं हो सका।'}`);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setAdminAuthenticated(false);
    setIsAdmin(false);
    setStatusNotice(null);
    onClose();
  };

  const renderPinSetupSection = () => {
    const firebaseReady = isFirebaseAdminVerified();
    const needsVerification = !isAdmin && !firebaseReady;

    return (
      <form
        onSubmit={handleSaveNewPin}
        className={`p-3 rounded-xl border space-y-2.5 ${
          isDarkMode
            ? 'bg-zinc-900/70 border-amber-500/30'
            : 'bg-amber-50/70 border-amber-300'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black font-serif" style={{ color: theme.sacredMaroon }}>
            🔑 नया एडमिन पिन सेट / रीसेट करें
          </span>
          <button
            type="button"
            onClick={() => setShowPinSetup(false)}
            className="text-[11px] font-bold underline opacity-75 hover:opacity-100 cursor-pointer"
          >
            बंद करें
          </button>
        </div>

        {needsVerification && (
          <div className="space-y-2">
            <p className="text-[11px] font-serif leading-relaxed opacity-85" style={{ color: theme.textSecondary }}>
              पिन सेट या रीसेट करने के लिए ऊपर Google एडमिन साइन-इन करें या रिकवरी वाक्यांश दर्ज करें:
            </p>
            <input
              type="password"
              autoComplete="off"
              value={recoveryInput}
              onChange={(e) => setRecoveryInput(e.target.value)}
              placeholder="रिकवरी वाक्यांश (Recovery Phrase)"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="password"
            autoComplete="new-password"
            value={newPinInput}
            onChange={(e) => setNewPinInput(e.target.value)}
            placeholder="नया पिन (न्यूनतम 4 अंक)"
            style={{
              backgroundColor: theme.bgSecondary,
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPinInput}
            onChange={(e) => setConfirmPinInput(e.target.value)}
            placeholder="नया पिन पुनः दर्ज करें"
            style={{
              backgroundColor: theme.bgSecondary,
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            style={{
              backgroundColor: theme.buttonPrimaryBg,
              color: theme.buttonPrimaryText,
            }}
            className="flex-1 min-h-[38px] py-1.5 px-3 rounded-lg text-xs font-bold font-serif transition cursor-pointer shadow-xs"
          >
            नया पिन सहेजें
          </button>
          {customPinSaved && (
            <button
              type="button"
              onClick={handleResetToDefaultPin}
              className="min-h-[38px] py-1.5 px-3 rounded-lg border border-amber-600/40 text-xs font-bold font-serif hover:bg-amber-600/10 transition cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>डिफ़ॉल्ट रीसेट</span>
            </button>
          )}
        </div>
      </form>
    );
  };

  const modalContent = (
    <div
      className="saheb-modal-backdrop saheb-modal-top animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="saheb-modal-dialog border-2 shadow-2xl"
      >
        <div
          style={{
            backgroundColor: theme.buttonPrimaryBg,
            color: theme.buttonPrimaryText,
            borderColor: theme.accentGold,
          }}
          className="px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <h2 className="font-serif font-black text-base sm:text-lg truncate">
              {language === 'pb'
                ? 'ਪ੍ਰਸ਼ਾਸਕ ਪ੍ਰਮਾਣੀਕਰਨ'
                : language === 'en'
                ? 'Administrator Access'
                : 'प्रशासक प्रमाणीकरण'}
            </h2>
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

        <div className="saheb-modal-body space-y-4">
          {statusNotice && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold text-center font-serif ${
                isDarkMode
                  ? 'bg-amber-950/60 border-amber-500/40 text-amber-200'
                  : 'bg-amber-50 border-amber-400 text-amber-950'
              }`}
            >
              {statusNotice}
            </div>
          )}

          {isAdmin ? (
            <div className="space-y-3">
              <div
                className={`p-3.5 rounded-2xl border text-xs font-serif leading-relaxed ${
                  isDarkMode
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    प्रशासक सत्र सक्रिय{auth?.currentUser?.email ? ` (${auth.currentUser.email})` : ''}
                  </span>
                </div>
                <p className="opacity-90">
                  {isFirebaseAdminVerified()
                    ? '☁️ Firebase Cloud Live Sync व एडमिन अनुमतियां पूरी तरह सक्रिय हैं।'
                    : 'स्थानीय पिन सत्र सक्रिय है। क्लाउड लाइव सिंक के लिए नीचे Google से भी लिंक कर सकते हैं।'}
                </p>
              </div>

              {!isFirebaseAdminVerified() && (
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={handleGoogleSignIn}
                  className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-amber-600/40 bg-amber-600/10 hover:bg-amber-600/20 text-amber-900 dark:text-amber-200 text-xs font-bold font-serif transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Cloud className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{isSigningIn ? 'साइन-इन हो रहा है...' : 'Google क्लाउड एडमिन लिंक करें'}</span>
                </button>
              )}

              {isAdminInjectorBuildEnabled() && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.dispatchEvent(new CustomEvent(OPEN_ADMIN_INJECTOR_EVENT));
                  }}
                  style={{
                    backgroundColor: theme.stepActiveBg,
                    borderColor: theme.accentGold,
                    color: theme.sacredMaroon,
                  }}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-bold font-serif transition cursor-pointer flex items-center justify-center gap-2 hover:brightness-95"
                >
                  <Database className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {language === 'pb'
                      ? 'ਪ੍ਰਸ਼ਾਸਕ ਟੂਲ (Authorized Admin Panel) ਖੋਲ੍ਹੋ'
                      : language === 'en'
                      ? 'Open Admin Tools & Panel'
                      : 'प्रशासक टूल (Authorized Admin Panel) खोलें'}
                  </span>
                </button>
              )}

              {showPinSetup ? (
                renderPinSetupSection()
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPinSetup(true)}
                  className="w-full min-h-[38px] py-2 px-3 rounded-xl border border-amber-600/30 text-xs font-bold font-serif hover:bg-amber-600/10 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>🔑 नया एडमिन पिन सेट / रीसेट करें</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold font-serif transition cursor-pointer flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'pb'
                    ? 'ਲੌਗ-ਆਉਟ ਕਰੋ'
                    : language === 'en'
                    ? 'Logout'
                    : 'लॉग-आउट करें'}
                </span>
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <button
                type="button"
                disabled={isSigningIn}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif transition cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
              >
                <Cloud className="w-4 h-4 shrink-0" />
                <span>{isSigningIn ? 'साइन-इन हो रहा है...' : 'Google से व्यवस्थापक साइन-इन करें'}</span>
              </button>

              <div className="flex items-center gap-2 py-1">
                <div className="flex-1 h-px bg-amber-600/20" />
                <span className="text-[11px] font-serif text-amber-800 dark:text-amber-300 font-bold">
                  {language === 'pb' ? 'ਜਾਂ ਗੁਪਤ ਪਿੰਨ ਦਰਜ ਕਰੋ' : language === 'en' ? 'Or enter secret PIN' : 'या एडमिन पिन / पासकी दर्ज करें'}
                </span>
                <div className="flex-1 h-px bg-amber-600/20" />
              </div>

              <form onSubmit={handlePasskeySubmit} className="space-y-2">
                {lockRemainingSec > 0 && (
                  <p className="text-xs font-bold font-serif text-center text-red-700 dark:text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
                    {language === 'pb'
                      ? `🔒 3 ਗਲਤ ਕੋਸ਼ਿਸ਼ਾਂ • ${lockRemainingSec}s ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ`
                      : language === 'en'
                      ? `🔒 Locked after 3 wrong attempts • Try again in ${lockRemainingSec}s`
                      : `🔒 3 गलत प्रयासों से लॉक • ${lockRemainingSec} सेकंड बाद पुनः प्रयास करें`}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-600 opacity-70 pointer-events-none" />
                    <input
                      type="password"
                      inputMode="text"
                      autoCapitalize="none"
                      autoCorrect="off"
                      autoComplete="off"
                      disabled={lockRemainingSec > 0}
                      value={passkeyInput}
                      onChange={(e) => setPasskeyInput(e.target.value)}
                      placeholder={
                        language === 'pb'
                          ? 'ਐਡਮਿਨ ਪਿੰਨ ਦਰਜ ਕਰੋ'
                          : language === 'en'
                          ? 'Enter Admin PIN'
                          : 'एडमिन पिन दर्ज करें'
                      }
                      style={{
                        backgroundColor: theme.bgSecondary,
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl border text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={lockRemainingSec > 0}
                    style={{
                      backgroundColor: theme.buttonPrimaryBg,
                      color: theme.buttonPrimaryText,
                    }}
                    className="min-h-[44px] py-2 px-4 rounded-xl text-xs sm:text-sm font-bold font-serif transition cursor-pointer shadow-xs whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {lockRemainingSec > 0
                      ? `${lockRemainingSec}s`
                      : language === 'pb'
                      ? 'ਪ੍ਰਮਾਣਿਤ'
                      : language === 'en'
                      ? 'Verify'
                      : 'सत्यापित करें'}
                  </button>
                </div>
              </form>

              {showPinSetup ? (
                renderPinSetupSection()
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPinSetup(true)}
                  className="w-full py-1.5 text-center text-xs font-bold font-serif text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  🔑 नया एडमिन पिन सेट / रीसेट करें
                </button>
              )}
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
