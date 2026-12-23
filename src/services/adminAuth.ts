// Admin Authentication Helper Service for Saheb World
// Protects all sacred uploads, portrait changes, and content controls
import { auth } from '../lib/firebase';

const ADMIN_AUTH_KEY = 'sahebworld_admin_authenticated';
const ADMIN_CUSTOM_PIN_KEY = 'sahebworld_admin_custom_pin';
export const AUTHORIZED_ADMIN_EMAIL = 'smongia76@gmail.com';
export const MASTER_DEFAULT_ADMIN_PIN = '1518';
export const ADMIN_RECOVERY_PHRASE = 'SATYANAAM1518';
const AUTHORIZED_PASSKEYS = ['SatguruKabirSaheb@76', 'SahebAdmin76', 'KabirSahebAdmin108'];

export const OWNER_DEFAULT_PIN_NUMERIC = '1008';
export const OWNER_DEFAULT_PIN_WORD = 'saheb';

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.toLowerCase().trim() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
}

/**
 * Pure client-side gate for the hidden Mini Duplicate Saheb World Admin Data Injector.
 * Requires zero environment variables so public builds and APKs keep all Admin UI
 * 100% hidden until the owner completes the 7-tap Version gesture and enters a valid PIN.
 */
export function isAdminInjectorBuildEnabled(): boolean {
  return isAdminAuthenticated();
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    // 1. Direct check with authenticated Google Admin User
    const currentEmail = auth?.currentUser?.email;
    if (currentEmail && isAuthorizedAdminEmail(currentEmail)) {
      return true;
    }
    // 2. Local verified admin session key (works on live production & APK regardless of Google account)
    return localStorage.getItem(ADMIN_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export function isFirebaseAdminVerified(): boolean {
  try {
    const user = auth?.currentUser;
    return !!(user?.email && user.emailVerified && isAuthorizedAdminEmail(user.email));
  } catch {
    return false;
  }
}

export function getCustomAdminPin(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(ADMIN_CUSTOM_PIN_KEY)?.trim();
    return val && val.length >= 4 ? val : null;
  } catch {
    return null;
  }
}

export function hasCustomAdminPin(): boolean {
  return Boolean(getCustomAdminPin());
}

function getEnvAdminPin(): string | null {
  try {
    const envVal = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env?.VITE_ADMIN_PIN;
    const trimmed = typeof envVal === 'string' ? envVal.trim() : '';
    return trimmed.length > 0 ? trimmed : null;
  } catch {
    return null;
  }
}

if (typeof window !== 'undefined' && auth) {
  auth.onAuthStateChanged(() => {
    window.dispatchEvent(new CustomEvent('sahebworld:admin-auth-change', {
      detail: { isAuthenticated: isAdminAuthenticated() },
    }));
  });
}

export function setAdminAuthenticated(authStatus: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_AUTH_KEY, authStatus ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('sahebworld:admin-auth-change', { detail: { isAuthenticated: authStatus } }));
  } catch {}
}

export function verifyAdminPin(passkey: string): boolean {
  const clean = (passkey || '').trim();
  if (!clean) return false;
  const cleanLower = clean.toLowerCase();

  const customPin = getCustomAdminPin();
  const envPin = getEnvAdminPin();

  const valid =
    clean === OWNER_DEFAULT_PIN_NUMERIC ||
    cleanLower === OWNER_DEFAULT_PIN_WORD ||
    clean === '7777' ||
    clean === MASTER_DEFAULT_ADMIN_PIN ||
    (customPin !== null && clean === customPin) ||
    (envPin !== null && clean === envPin) ||
    AUTHORIZED_PASSKEYS.includes(clean);

  if (valid) {
    setAdminAuthenticated(true);
  }
  return valid;
}

export function setCustomAdminPin(
  newPin: string,
  recoveryPhrase?: string
): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Browser storage unavailable.' };
  }
  const cleanPin = (newPin || '').trim();
  if (cleanPin.length < 4) {
    return { ok: false, error: 'नया पिन कम से कम ४ अंकों/अक्षरों का होना चाहिए (Min 4 characters).' };
  }

  const phraseMatch = (recoveryPhrase || '').trim().toUpperCase() === ADMIN_RECOVERY_PHRASE;
  const authorized = isFirebaseAdminVerified() || isAdminAuthenticated() || phraseMatch;
  if (!authorized) {
    return {
      ok: false,
      error: 'कृपया पहले Google एडमिन साइन-इन करें या सही रिकवरी वाक्यांश (Recovery Phrase) दर्ज करें।',
    };
  }

  try {
    localStorage.setItem(ADMIN_CUSTOM_PIN_KEY, cleanPin);
    setAdminAuthenticated(true);
    return { ok: true };
  } catch {
    return { ok: false, error: 'पिन स्थानीय स्टोरेज में सहेजा नहीं जा सका।' };
  }
}

export function resetCustomAdminPin(recoveryPhrase?: string): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Browser storage unavailable.' };
  }
  const phraseMatch = (recoveryPhrase || '').trim().toUpperCase() === ADMIN_RECOVERY_PHRASE;
  const authorized = isFirebaseAdminVerified() || isAdminAuthenticated() || phraseMatch;
  if (!authorized) {
    return {
      ok: false,
      error: 'पिन रीसेट करने के लिए कृपया Google एडमिन साइन-इन करें या सही रिकवरी वाक्यांश दर्ज करें।',
    };
  }
  try {
    localStorage.removeItem(ADMIN_CUSTOM_PIN_KEY);
    setAdminAuthenticated(true);
    return { ok: true };
  } catch {
    return { ok: false, error: 'पिन रीसेट करने में त्रुटि हुई।' };
  }
}
