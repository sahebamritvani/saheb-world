import {
  GoogleAuthProvider,
  User,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { getHaziriState, getTodayDateKey } from './haziriStore';
import { isAuthorizedAdminEmail, setAdminAuthenticated } from './adminAuth';

export type SeekerBadgeLevel = 'jigyasa' | 'sadhak' | 'hans';

export interface SeekerSadhanaProfile {
  ownerId: string;
  displayName: string;
  email: string;
  photoUrl: string;
  streak: number;
  dailyMinutes: number;
  totalDays: number;
  badgeLevel: SeekerBadgeLevel;
  badgeLabel: string;
  updatedAtIso?: string;
}

const AUTH_REDIRECT_CONTEXT_KEY = 'sahebworld_google_auth_context';
export const SEEKER_PROFILE_SYNC_EVENT = 'sahebworld:seeker-profile-updated';

export function computeSeekerBadge(streak: number, dailyMinutes: number, totalDays: number): {
  level: SeekerBadgeLevel;
  hi: string;
  pb: string;
  en: string;
  emoji: string;
} {
  if (streak >= 30 || totalDays >= 60 || dailyMinutes >= 45) {
    return { level: 'hans', hi: 'हंस', pb: 'ਹੰਸ', en: 'Hans', emoji: '🦢' };
  }
  if (streak >= 7 || totalDays >= 15 || dailyMinutes >= 15) {
    return { level: 'sadhak', hi: 'साधक', pb: 'ਸਾਧਕ', en: 'Sadhak', emoji: '🪔' };
  }
  return { level: 'jigyasa', hi: 'जिज्ञासु', pb: 'ਜਿਗਿਆਸੂ', en: 'Jigyasa', emoji: '✦' };
}

export function readLocalSadhanaStats(): {
  streak: number;
  dailyMinutes: number;
  totalDays: number;
} {
  const haziri = getHaziriState();
  let dailyMinutes = 0;

  try {
    const todayKey = getTodayDateKey();
    const raw = localStorage.getItem(`sahebworld_sadhana_progress_${todayKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.dhyanMinutesDone === 'number') {
        dailyMinutes = Math.max(0, Math.round(parsed.dhyanMinutesDone));
      }
    }
    const meditationMins = parseInt(localStorage.getItem('sahebworld_meditation_total_mins') || '0', 10);
    if (!Number.isNaN(meditationMins) && meditationMins > dailyMinutes && dailyMinutes === 0) {
      dailyMinutes = Math.min(240, meditationMins);
    }
  } catch {
    // preserve default 0
  }

  return {
    streak: Math.max(0, Math.round(haziri.currentStreak || 0)),
    dailyMinutes: Math.max(0, Math.round(dailyMinutes)),
    totalDays: Math.max(0, Math.round(haziri.totalDays || 0)),
  };
}

function isMobileOrStandaloneWebView(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = (navigator.userAgent || '').toLowerCase();
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  const isMobile = /android|iphone|ipad|ipod|mobile/i.test(ua);
  const isWebView = /wv\)|fbav|instagram|line\//i.test(ua);
  // In mobile standalone/WebView, popup windows frequently fail or get blocked; redirect handles them reliably
  return (isStandalone && isMobile) || isWebView;
}

export async function signInWithGoogleSmart(
  context: 'seeker' | 'admin'
): Promise<{ user: User | null; redirected: boolean; error?: string }> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    sessionStorage.setItem(AUTH_REDIRECT_CONTEXT_KEY, context);
  } catch {}

  if (isMobileOrStandaloneWebView()) {
    try {
      await signInWithRedirect(auth, provider);
      return { user: null, redirected: true };
    } catch (redirectErr: unknown) {
      return {
        user: null,
        redirected: false,
        error: redirectErr instanceof Error ? redirectErr.message : String(redirectErr),
      };
    }
  }

  try {
    const result = await signInWithPopup(auth, provider);
    try {
      sessionStorage.removeItem(AUTH_REDIRECT_CONTEXT_KEY);
    } catch {}
    return { user: result.user, redirected: false };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);

    // Automatic mobile/PWA/popup-blocked fallback to Google Redirect flow
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment' ||
      msg.toLowerCase().includes('popup') ||
      /android|iphone|ipad/i.test(navigator.userAgent || '')
    ) {
      try {
        await signInWithRedirect(auth, provider);
        return { user: null, redirected: true };
      } catch (redirectErr: unknown) {
        return {
          user: null,
          redirected: false,
          error: redirectErr instanceof Error ? redirectErr.message : String(redirectErr),
        };
      }
    }

    return { user: null, redirected: false, error: msg };
  }
}

export async function processPendingGoogleRedirectResult(): Promise<void> {
  if (typeof window === 'undefined' || !auth) return;
  try {
    const result = await getRedirectResult(auth);
    if (!result?.user) return;

    let ctx = 'seeker';
    try {
      ctx = sessionStorage.getItem(AUTH_REDIRECT_CONTEXT_KEY) || 'seeker';
      sessionStorage.removeItem(AUTH_REDIRECT_CONTEXT_KEY);
    } catch {}

    const email = result.user.email?.toLowerCase().trim() || '';
    if (ctx === 'admin' && isAuthorizedAdminEmail(email)) {
      setAdminAuthenticated(true);
    }

    await syncSeekerProfileToCloud(result.user);
  } catch (err) {
    console.warn('[Auth Redirect Notice]', err);
  }
}

export async function syncSeekerProfileToCloud(user: User): Promise<SeekerSadhanaProfile | null> {
  if (!user?.uid || !db) return null;

  const localStats = readLocalSadhanaStats();
  const profileRef = doc(db, 'users', user.uid, 'sadhanaProfile', 'main');

  let cloudData: Partial<SeekerSadhanaProfile> | null = null;
  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      cloudData = snap.data() as Partial<SeekerSadhanaProfile>;
    }
  } catch {
    // Offline or first write
  }

  // Merge non-destructively using highest values so progress is never lost
  const mergedStreak = Math.max(localStats.streak, Number(cloudData?.streak || 0));
  const mergedMinutes = Math.max(localStats.dailyMinutes, Number(cloudData?.dailyMinutes || 0));
  const mergedTotalDays = Math.max(localStats.totalDays, Number(cloudData?.totalDays || 0));
  const badge = computeSeekerBadge(mergedStreak, mergedMinutes, mergedTotalDays);

  // Also restore cloud haziri/minutes into local if cloud is ahead
  try {
    const todayKey = getTodayDateKey();
    const progKey = `sahebworld_sadhana_progress_${todayKey}`;
    const existingRaw = localStorage.getItem(progKey);
    const existingProg = existingRaw ? JSON.parse(existingRaw) : { sakhisDone: 1, dhyanMinutesDone: 0, mantraDone: 108, nitnemDone: false };
    if (mergedMinutes > (existingProg.dhyanMinutesDone || 0)) {
      existingProg.dhyanMinutesDone = mergedMinutes;
      localStorage.setItem(progKey, JSON.stringify(existingProg));
    }
  } catch {}

  const displayName = (user.displayName || user.email?.split('@')[0] || 'Saheb Sadhak').slice(0, 80);
  const profilePayload = {
    ownerId: user.uid,
    displayName,
    email: (user.email || '').slice(0, 160),
    photoUrl: (user.photoURL || '').slice(0, 500),
    streak: mergedStreak,
    dailyMinutes: mergedMinutes,
    totalDays: mergedTotalDays,
    badgeLevel: badge.level,
    badgeLabel: badge.hi,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(profileRef, profilePayload, { merge: true });
  } catch (err) {
    console.warn('[Seeker Cloud Sync] Unable to persist to Firestore:', err);
  }

  const finalProfile: SeekerSadhanaProfile = {
    ownerId: user.uid,
    displayName,
    email: profilePayload.email,
    photoUrl: profilePayload.photoUrl,
    streak: mergedStreak,
    dailyMinutes: mergedMinutes,
    totalDays: mergedTotalDays,
    badgeLevel: badge.level,
    badgeLabel: badge.hi,
    updatedAtIso: new Date().toISOString(),
  };

  try {
    window.dispatchEvent(new CustomEvent(SEEKER_PROFILE_SYNC_EVENT, { detail: finalProfile }));
  } catch {}

  return finalProfile;
}

export async function signOutSeeker(): Promise<void> {
  try {
    await signOut(auth);
  } catch {}
}
