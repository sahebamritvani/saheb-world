import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Clock,
  Info,
  ShieldCheck,
  ShieldAlert,
  Save,
  ExternalLink,
  Volume2,
  CheckCircle2,
  Sunrise,
  Sunset,
  Sparkles,
} from 'lucide-react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { Language } from '../types';
import { translations } from '../data/translations';
import { useAppTheme } from '../theme/ThemeContext';
import { satyanaamAudio } from '../services/audioDhun';

interface NityaVaniSettingsProps {
  language: Language;
}

type TimeFormatMode = '12h' | '24h';

const STORAGE_KEYS = {
  morningEnabled: 'sahebworld_morning_reminder_enabled',
  morningTime: 'sahebworld_morning_reminder_time',
  eveningEnabled: 'sahebworld_evening_reminder_enabled',
  eveningTime: 'sahebworld_evening_reminder_time',
  chintanEnabled: 'sahebworld_chintan_reminder_enabled',
  chintanTime: 'sahebworld_chintan_reminder_time',
  mantraEnabled: 'sahebworld_mantra_reminder_enabled',
  mantraTime: 'sahebworld_mantra_reminder_time',
  legacyEnabled: 'sahebworld_nitya_vani_enabled',
  legacyTime: 'sahebworld_nitya_vani_time',
  timeFormat: 'sahebworld_reminder_time_format',
  localUpdatedAt: 'sahebworld_reminders_local_updated_at',
};

function normalize24hTime(val: string | null | undefined, fallback: string): string {
  if (!val || typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  const m = trimmed.match(/^([01]?[0-9]|2[0-3]):([0-5][0-9])$/);
  if (!m) return fallback;
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

function parse24hParts(time24: string): { hour24: number; minute: number; hour12: number; period: 'AM' | 'PM' } {
  const safe = normalize24hTime(time24, '05:00');
  const [hStr, mStr] = safe.split(':');
  const hour24 = Math.min(23, Math.max(0, parseInt(hStr, 10) || 0));
  const minute = Math.min(59, Math.max(0, parseInt(mStr, 10) || 0));
  const period: 'AM' | 'PM' = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour24, minute, hour12, period };
}

function to24hString(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function formatDisplayTime(time24: string, mode: TimeFormatMode): string {
  const { hour24, minute, hour12, period } = parse24hParts(time24);
  const mm = String(minute).padStart(2, '0');
  if (mode === '24h') {
    return `${String(hour24).padStart(2, '0')}:${mm}`;
  }
  return `${String(hour12).padStart(2, '0')}:${mm} ${period}`;
}

function getLocalDateStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface ReminderStateSnapshot {
  morningEnabled: boolean;
  morningTime: string;
  eveningEnabled: boolean;
  eveningTime: string;
  chintanEnabled: boolean;
  chintanTime: string;
  mantraEnabled: boolean;
  mantraTime: string;
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const HOURS_24 = Array.from({ length: 24 }, (_, i) => i);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => i);

export const NityaVaniSettings: React.FC<NityaVaniSettingsProps> = ({ language }) => {
  const { theme } = useAppTheme();
  const t = translations[language];
  const isHi = language === 'hi';
  const isPb = language === 'pb';

  const [user, setUser] = useState<User | null>(null);

  const [timeFormat, setTimeFormat] = useState<TimeFormatMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.timeFormat);
      if (saved === '24h' || saved === '12h') return saved;
    }
    return '12h';
  });

  // Morning reminder state (अमृतवेला नितनेम व ध्यान)
  const [morningEnabled, setMorningEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.morningEnabled);
      if (saved !== null) return saved === 'true';
      const legacy = localStorage.getItem(STORAGE_KEYS.legacyEnabled);
      if (legacy !== null) return legacy === 'true';
    }
    return true;
  });

  const [morningTime, setMorningTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.morningTime);
      if (saved) return normalize24hTime(saved, '05:00');
      const legacy = localStorage.getItem(STORAGE_KEYS.legacyTime);
      if (legacy) return normalize24hTime(legacy, '05:00');
    }
    return '05:00';
  });

  // Evening reminder state (संध्या आरती व नाम सुमिरन)
  const [eveningEnabled, setEveningEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.eveningEnabled);
      if (saved !== null) return saved === 'true';
    }
    return true;
  });

  const [eveningTime, setEveningTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.eveningTime);
      if (saved) return normalize24hTime(saved, '19:00');
    }
    return '19:00';
  });

  // Daily Chintan & Mantra states
  const [chintanEnabled, setChintanEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEYS.chintanEnabled) === 'true';
    }
    return false;
  });

  const [chintanTime, setChintanTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return normalize24hTime(localStorage.getItem(STORAGE_KEYS.chintanTime), '12:00');
    }
    return '12:00';
  });

  const [mantraEnabled, setMantraEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEYS.mantraEnabled) === 'true';
    }
    return false;
  });

  const [mantraTime, setMantraTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return normalize24hTime(localStorage.getItem(STORAGE_KEYS.mantraTime), '16:00');
    }
    return '16:00';
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [inlineChangeBadge, setInlineChangeBadge] = useState<string | null>(null);
  const [testAlertToast, setTestAlertToast] = useState<string | null>(null);
  const [activeScheduledNotice, setActiveScheduledNotice] = useState<string | null>(null);

  const [permission, setPermission] = useState<NotificationPermission>(() => {
    return typeof Notification !== 'undefined' ? Notification.permission : 'default';
  });

  const lastLocalEditRef = useRef<number>(0);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const badgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  // Keep ref to latest state for reliable immediate persistence + async Firestore flush
  const stateRef = useRef<ReminderStateSnapshot>({
    morningEnabled,
    morningTime,
    eveningEnabled,
    eveningTime,
    chintanEnabled,
    chintanTime,
    mantraEnabled,
    mantraTime,
  });

  useEffect(() => {
    stateRef.current = {
      morningEnabled,
      morningTime,
      eveningEnabled,
      eveningTime,
      chintanEnabled,
      chintanTime,
      mantraEnabled,
      mantraTime,
    };
  }, [
    morningEnabled,
    morningTime,
    eveningEnabled,
    eveningTime,
    chintanEnabled,
    chintanTime,
    mantraEnabled,
    mantraTime,
  ]);

  const writeLocalStorageSnapshot = useCallback((snap: ReminderStateSnapshot, editedNow = true) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.morningEnabled, String(snap.morningEnabled));
      localStorage.setItem(STORAGE_KEYS.morningTime, normalize24hTime(snap.morningTime, '05:00'));
      localStorage.setItem(STORAGE_KEYS.eveningEnabled, String(snap.eveningEnabled));
      localStorage.setItem(STORAGE_KEYS.eveningTime, normalize24hTime(snap.eveningTime, '19:00'));
      localStorage.setItem(STORAGE_KEYS.chintanEnabled, String(snap.chintanEnabled));
      localStorage.setItem(STORAGE_KEYS.chintanTime, normalize24hTime(snap.chintanTime, '12:00'));
      localStorage.setItem(STORAGE_KEYS.mantraEnabled, String(snap.mantraEnabled));
      localStorage.setItem(STORAGE_KEYS.mantraTime, normalize24hTime(snap.mantraTime, '16:00'));
      localStorage.setItem(
        STORAGE_KEYS.legacyEnabled,
        String(snap.morningEnabled || snap.eveningEnabled || snap.chintanEnabled || snap.mantraEnabled)
      );
      localStorage.setItem(STORAGE_KEYS.legacyTime, normalize24hTime(snap.morningTime, '05:00'));
      if (editedNow) {
        const now = Date.now();
        lastLocalEditRef.current = now;
        localStorage.setItem(STORAGE_KEYS.localUpdatedAt, String(now));
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, []);

  const syncSnapshotToFirestore = useCallback(
    async (snap: ReminderStateSnapshot, targetUser: User | null) => {
      if (!targetUser || !targetUser.emailVerified) return;
      const safeLang = language === 'pb' || language === 'en' ? language : 'hi';
      try {
        const settingsRef = doc(db, 'users', targetUser.uid, 'settings', 'default');
        await setDoc(
          settingsRef,
          {
            morningEnabled: Boolean(snap.morningEnabled),
            morningTime: normalize24hTime(snap.morningTime, '05:00'),
            eveningEnabled: Boolean(snap.eveningEnabled),
            eveningTime: normalize24hTime(snap.eveningTime, '19:00'),
            chintanEnabled: Boolean(snap.chintanEnabled),
            chintanTime: normalize24hTime(snap.chintanTime, '12:00'),
            mantraEnabled: Boolean(snap.mantraEnabled),
            mantraTime: normalize24hTime(snap.mantraTime, '16:00'),
            nityaVaniEnabled: Boolean(
              snap.morningEnabled || snap.eveningEnabled || snap.chintanEnabled || snap.mantraEnabled
            ),
            nityaVaniTime: normalize24hTime(snap.morningTime, '05:00'),
            language: safeLang,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${targetUser.uid}/settings/default`);
      }
    },
    [language]
  );

  const flashChangeBadge = useCallback((msg: string) => {
    setInlineChangeBadge(msg);
    if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current);
    badgeTimerRef.current = setTimeout(() => setInlineChangeBadge(null), 2600);
  }, []);

  const commitChange = useCallback(
    (patch: Partial<ReminderStateSnapshot>, feedbackMsg: string) => {
      const next: ReminderStateSnapshot = {
        ...stateRef.current,
        ...patch,
      };
      stateRef.current = next;

      if (patch.morningEnabled !== undefined) setMorningEnabled(patch.morningEnabled);
      if (patch.morningTime !== undefined) setMorningTime(patch.morningTime);
      if (patch.eveningEnabled !== undefined) setEveningEnabled(patch.eveningEnabled);
      if (patch.eveningTime !== undefined) setEveningTime(patch.eveningTime);
      if (patch.chintanEnabled !== undefined) setChintanEnabled(patch.chintanEnabled);
      if (patch.chintanTime !== undefined) setChintanTime(patch.chintanTime);
      if (patch.mantraEnabled !== undefined) setMantraEnabled(patch.mantraEnabled);
      if (patch.mantraTime !== undefined) setMantraTime(patch.mantraTime);

      writeLocalStorageSnapshot(next, true);
      flashChangeBadge(feedbackMsg);

      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = setTimeout(() => {
        syncSnapshotToFirestore(next, user);
      }, 350);
    },
    [flashChangeBadge, syncSnapshotToFirestore, user, writeLocalStorageSnapshot]
  );

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current);
    };
  }, []);

  const handleToggleTimeFormat = (fmt: TimeFormatMode) => {
    setTimeFormat(fmt);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.timeFormat, fmt);
      } catch {}
    }
  };

  const triggerScheduledAlert = useCallback(
    (type: 'morning' | 'evening' | 'chintan' | 'mantra') => {
      try {
        satyanaamAudio.ringSatyanaamTripleChime();
      } catch {}

      const title =
        type === 'morning'
          ? isHi
            ? '।। सत्यनाम ।। प्रातः अमृतवेला नितनेम व ध्यान'
            : isPb
            ? '।। ਸਤਯਨਾਮ ।। ਸਵੇਰ ਅੰਮ੍ਰਿਤਵੇਲਾ ਨਿਤਨੇਮ ਤੇ ਧਿਆਨ'
            : 'Satyanaam - Morning Nitnem & Dhyan'
          : type === 'evening'
          ? isHi
            ? '।। सत्यनाम ।। सायं संध्या आरती व नाम सुमिरन'
            : isPb
            ? '।। ਸਤਯਨਾਮ ।। ਸ਼ਾਮ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਨਾਮ ਸਿਮਰਨ'
            : 'Satyanaam - Evening Aarti & Simran'
          : type === 'chintan'
          ? isHi
            ? '।। सत्यनाम ।। पावन दैनिक चिंतन समय'
            : isPb
            ? '।। ਸਤਯਨਾਮ ।। ਪਾਵਨ ਰੋਜ਼ਾਨਾ ਚਿੰਤਨ ਸਮਾਂ'
            : 'Satyanaam - Daily Chintan Time'
          : isHi
          ? '।। सत्यनाम ।। नाम-सिमरन (मंत्र) ट्रैकर स्मरण'
          : isPb
          ? '।। ਸਤਯਨਾਮ ।। ਨਾਮ-ਸਿਮਰਨ (ਮੰਤਰ) ਯਾਦ-ਦਹਾਨੀ'
          : 'Satyanaam - Mantra Tracker Reminder';

      const body =
        type === 'morning'
          ? isHi
            ? 'उठ जाग मुसाफिर भोर भई, अब रैन कहाँ जो सोवत है।'
            : isPb
            ? 'ਉੱਠ ਜਾਗ ਮੁਸਾਫਿਰ ਭੋਰ ਭਈ, ਅਬ ਰੈਣ ਕਹਾਂ ਜੋ ਸੋਵਤ ਹੈ।'
            : 'Awaken to the sacred dawn.'
          : type === 'evening'
          ? isHi
            ? 'सांझ भई दिन बीता, घट में जोत जगाओ।'
            : isPb
            ? 'ਸਾਂਝ ਭਈ ਦਿਨ ਬੀਤਾ, ਘਟ ਮੇਂ ਜੋਤ ਜਗਾਓ।'
            : 'Evening falls. Kindle the flame of devotion.'
          : type === 'chintan'
          ? isHi
            ? 'आज का पावन दैनिक चिंतन एवं साखी स्वाध्याय पूर्ण करें।'
            : isPb
            ? 'ਅੱਜ ਦਾ ਪਾਵਨ ਰੋਜ਼ਾਨਾ ਚਿੰਤਨ ਅਤੇ ਸਾਖੀ ਸਵਾਧਿਆਏ ਪੂਰਾ ਕਰੋ।'
            : 'Time for your daily contemplation and sacred study.'
          : isHi
          ? 'अपने आज के नाम-सिमरन (माला) का लक्ष्य पूर्ण करें।'
          : isPb
          ? 'ਆਪਣੇ ਅੱਜ ਦੇ ਨਾਮ-ਸਿਮਰਨ (ਮਾਲਾ) ਦਾ ਟੀਚਾ ਪੂਰਾ ਕਰੋ।'
          : 'Keep up with your daily mantra chanting goals.';

      setActiveScheduledNotice(body);
      setTimeout(() => setActiveScheduledNotice(null), 8000);

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(title, {
            body,
            icon: '/images/saheb_world_logo_main.webp',
            badge: '/images/saheb_world_logo_main.webp',
          });
        } catch {}
      }
    },
    [isHi, isPb]
  );

  // Active Background Scheduler: checks local clock every 20 seconds
  useEffect(() => {
    const checkSchedule = () => {
      if (typeof window === 'undefined') return;
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${hours}:${minutes}`;
      const todayDateStr = getLocalDateStamp(now);

      if (morningEnabled && currentTimeStr === morningTime) {
        const lastMorning = localStorage.getItem('sahebworld_last_morning_alert');
        if (lastMorning !== todayDateStr) {
          localStorage.setItem('sahebworld_last_morning_alert', todayDateStr);
          triggerScheduledAlert('morning');
        }
      }

      if (eveningEnabled && currentTimeStr === eveningTime) {
        const lastEvening = localStorage.getItem('sahebworld_last_evening_alert');
        if (lastEvening !== todayDateStr) {
          localStorage.setItem('sahebworld_last_evening_alert', todayDateStr);
          triggerScheduledAlert('evening');
        }
      }

      if (chintanEnabled && currentTimeStr === chintanTime) {
        const lastChintan = localStorage.getItem('sahebworld_last_chintan_alert');
        if (lastChintan !== todayDateStr) {
          localStorage.setItem('sahebworld_last_chintan_alert', todayDateStr);
          triggerScheduledAlert('chintan');
        }
      }

      if (mantraEnabled && currentTimeStr === mantraTime) {
        const lastMantra = localStorage.getItem('sahebworld_last_mantra_alert');
        if (lastMantra !== todayDateStr) {
          localStorage.setItem('sahebworld_last_mantra_alert', todayDateStr);
          triggerScheduledAlert('mantra');
        }
      }
    };

    const interval = setInterval(checkSchedule, 20000);
    checkSchedule();
    return () => clearInterval(interval);
  }, [
    morningEnabled,
    morningTime,
    eveningEnabled,
    eveningTime,
    chintanEnabled,
    chintanTime,
    mantraEnabled,
    mantraTime,
    triggerScheduledAlert,
  ]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Listener (only hydrates if server record is newer than local edit timestamp)
  useEffect(() => {
    if (!user) return;

    const settingsRef = doc(db, 'users', user.uid, 'settings', 'default');
    const unsubscribe = onSnapshot(
      settingsRef,
      (docSnap) => {
        if (!docSnap.exists()) return;
        // Never overwrite an active or recent user toggle/time edit
        if (Date.now() - lastLocalEditRef.current < 5000) return;

        const data = docSnap.data();
        const serverUpdatedMs =
          typeof data.updatedAt === 'string' ? Date.parse(data.updatedAt) || 0 : 0;
        let localUpdatedMs = 0;
        if (typeof window !== 'undefined') {
          localUpdatedMs = Number(localStorage.getItem(STORAGE_KEYS.localUpdatedAt) || '0') || 0;
        }
        // If the user has newer local edits (including offline/unverified), preserve local state
        if (localUpdatedMs > 0 && (!serverUpdatedMs || serverUpdatedMs <= localUpdatedMs)) {
          return;
        }

        const next: ReminderStateSnapshot = {
          morningEnabled:
            data.morningEnabled !== undefined ? Boolean(data.morningEnabled) : stateRef.current.morningEnabled,
          morningTime: data.morningTime
            ? normalize24hTime(String(data.morningTime), stateRef.current.morningTime)
            : stateRef.current.morningTime,
          eveningEnabled:
            data.eveningEnabled !== undefined ? Boolean(data.eveningEnabled) : stateRef.current.eveningEnabled,
          eveningTime: data.eveningTime
            ? normalize24hTime(String(data.eveningTime), stateRef.current.eveningTime)
            : stateRef.current.eveningTime,
          chintanEnabled:
            data.chintanEnabled !== undefined ? Boolean(data.chintanEnabled) : stateRef.current.chintanEnabled,
          chintanTime: data.chintanTime
            ? normalize24hTime(String(data.chintanTime), stateRef.current.chintanTime)
            : stateRef.current.chintanTime,
          mantraEnabled:
            data.mantraEnabled !== undefined ? Boolean(data.mantraEnabled) : stateRef.current.mantraEnabled,
          mantraTime: data.mantraTime
            ? normalize24hTime(String(data.mantraTime), stateRef.current.mantraTime)
            : stateRef.current.mantraTime,
        };

        stateRef.current = next;
        setMorningEnabled(next.morningEnabled);
        setMorningTime(next.morningTime);
        setEveningEnabled(next.eveningEnabled);
        setEveningTime(next.eveningTime);
        setChintanEnabled(next.chintanEnabled);
        setChintanTime(next.chintanTime);
        setMantraEnabled(next.mantraEnabled);
        setMantraTime(next.mantraTime);
        writeLocalStorageSnapshot(next, false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/settings/default`);
      }
    );

    return () => unsubscribe();
  }, [user, writeLocalStorageSnapshot]);

  const requestPermission = async () => {
    if (typeof Notification === 'undefined' || isIframe) return 'denied';
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      return 'denied';
    }
  };

  const handleTestAlert = (type: 'morning' | 'evening' | 'chintan' | 'mantra') => {
    try {
      satyanaamAudio.ringSatyanaamTripleChime();
    } catch {}

    const title =
      type === 'morning'
        ? isHi
          ? 'प्रातः स्मरण (परीक्षण)'
          : isPb
          ? 'ਸਵੇਰ ਦਾ ਸਿਮਰਨ (ਟੈਸਟ)'
          : 'Morning Reminder (Test)'
        : isHi
        ? 'सायं स्मरण (परीक्षण)'
        : isPb
        ? 'ਸ਼ਾਮ ਦਾ ਸਿਮਰਨ (ਟੈਸਟ)'
        : 'Evening Reminder (Test)';

    const body =
      type === 'morning'
        ? isHi
          ? 'प्रातः कालीन नितनेम स्वाध्याय करें।'
          : isPb
          ? 'ਸਵੇਰ ਦਾ ਨਿਤਨੇਮ ਸਵਾਧਿਆਏ ਕਰੋ।'
          : 'Morning Nitnem study.'
        : isHi
        ? 'सायं कालीन आरती व सुमिरन करें।'
        : isPb
        ? 'ਸ਼ਾਮ ਦੀ ਆਰਤੀ ਤੇ ਸਿਮਰਨ ਕਰੋ।'
        : 'Evening Aarti and Simran.';

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: '/images/saheb_world_logo_main.webp' });
      } catch {}
    }

    setTestAlertToast(
      type === 'morning'
        ? isHi
          ? `प्रातः स्मरण परीक्षण सफल (${formatDisplayTime(morningTime, timeFormat)})`
          : isPb
          ? `ਸਵੇਰ ਸਿਮਰਨ ਟੈਸਟ ਸਫਲ (${formatDisplayTime(morningTime, timeFormat)})`
          : `Morning reminder tested (${formatDisplayTime(morningTime, timeFormat)})`
        : isHi
        ? `सायं स्मरण परीक्षण सफल (${formatDisplayTime(eveningTime, timeFormat)})`
        : isPb
        ? `ਸ਼ਾਮ ਸਿਮਰਨ ਟੈਸਟ ਸਫਲ (${formatDisplayTime(eveningTime, timeFormat)})`
        : `Evening reminder tested (${formatDisplayTime(eveningTime, timeFormat)})`
    );
    setTimeout(() => setTestAlertToast(null), 3500);
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedSuccess(false);

    const snap = stateRef.current;
    writeLocalStorageSnapshot(snap, true);
    await syncSnapshotToFirestore(snap, user);

    setSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const renderTimeSelector = (
    slot: 'morning' | 'evening',
    value24: string,
    onChange24: (next24: string) => void
  ) => {
    const { hour24, minute, hour12, period } = parse24hParts(value24);
    const formatted = formatDisplayTime(value24, timeFormat);

    return (
      <div className="pt-2 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div
            className="flex items-center gap-1.5 text-[11px] font-bold opacity-85"
            style={{ color: theme.textPrimary }}
          >
            <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>
              {slot === 'morning'
                ? isHi
                  ? 'प्रातः समय चुनें'
                  : isPb
                  ? 'ਸਵੇਰ ਦਾ ਸਮਾਂ ਚੁਣੋ'
                  : 'Select Morning Time'
                : isHi
                ? 'सायं समय चुनें'
                : isPb
                ? 'ਸ਼ਾਮ ਦਾ ਸਮਾਂ ਚੁਣੋ'
                : 'Select Evening Time'}
            </span>
          </div>

          <span
            className="px-2.5 py-0.5 rounded-md font-mono font-black text-xs border"
            style={{
              backgroundColor: theme.bgSecondary,
              borderColor: theme.accentGold,
              color: theme.sacredMaroon,
            }}
          >
            {formatted}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Hour Selector */}
          <div className="flex items-center gap-1 flex-1 min-w-[150px]">
            <select
              aria-label={slot === 'morning' ? 'Morning Hour' : 'Evening Hour'}
              value={timeFormat === '12h' ? hour12 : hour24}
              onChange={(e) => {
                const pickedHour = parseInt(e.target.value, 10);
                if (timeFormat === '12h') {
                  onChange24(to24hString(pickedHour, minute, period));
                } else {
                  onChange24(`${String(pickedHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
                }
              }}
              className="flex-1 min-h-[42px] px-2.5 py-1.5 rounded-lg border text-sm font-bold font-mono text-center outline-none cursor-pointer focus:ring-2 focus:ring-amber-500/40"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
            >
              {(timeFormat === '12h' ? HOURS_12 : HOURS_24).map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')} {isHi ? 'बजे' : isPb ? 'ਵਜੇ' : 'hr'}
                </option>
              ))}
            </select>

            <span className="font-mono font-black text-base opacity-70" style={{ color: theme.textPrimary }}>
              :
            </span>

            {/* Minute Selector */}
            <select
              aria-label={slot === 'morning' ? 'Morning Minute' : 'Evening Minute'}
              value={minute}
              onChange={(e) => {
                const pickedMin = parseInt(e.target.value, 10);
                if (timeFormat === '12h') {
                  onChange24(to24hString(hour12, pickedMin, period));
                } else {
                  onChange24(`${String(hour24).padStart(2, '0')}:${String(pickedMin).padStart(2, '0')}`);
                }
              }}
              className="flex-1 min-h-[42px] px-2.5 py-1.5 rounded-lg border text-sm font-bold font-mono text-center outline-none cursor-pointer focus:ring-2 focus:ring-amber-500/40"
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
            >
              {MINUTES_60.map((m) => (
                <option key={m} value={m}>
                  {String(m).padStart(2, '0')} {isHi ? 'मि.' : isPb ? 'ਮਿੰਟ' : 'min'}
                </option>
              ))}
            </select>
          </div>

          {/* 12-Hour AM / PM Toggle */}
          {timeFormat === '12h' && (
            <div
              className="inline-flex rounded-lg border p-0.5 shrink-0"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.bgSecondary }}
              role="group"
              aria-label="AM or PM"
            >
              {(['AM', 'PM'] as const).map((p) => {
                const active = period === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange24(to24hString(hour12, minute, p))}
                    className={`min-h-[38px] px-3 py-1 rounded-md text-xs font-mono font-black transition cursor-pointer ${
                      active
                        ? 'bg-[#8B2500] text-white shadow-xs'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-amber-500/10'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}

          {/* Test Sound Button */}
          <button
            type="button"
            onClick={() => handleTestAlert(slot)}
            className="min-h-[42px] px-3 py-2 rounded-lg border text-xs font-bold flex items-center gap-1 hover:bg-amber-500/10 cursor-pointer shrink-0"
            style={{ borderColor: theme.accentGold, color: theme.sacredMaroon }}
            title={
              slot === 'morning'
                ? isHi
                  ? 'प्रातः स्मरण परीक्षण'
                  : isPb
                  ? 'ਸਵੇਰ ਸਿਮਰਨ ਟੈਸਟ'
                  : 'Test morning alert'
                : isHi
                ? 'सायं स्मरण परीक्षण'
                : isPb
                ? 'ਸ਼ਾਮ ਸਿਮਰਨ ਟੈਸਟ'
                : 'Test evening alert'
            }
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isHi ? 'परीक्षण' : isPb ? 'ਟੈਸਟ' : 'Test'}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className="p-4 sm:p-5 rounded-2xl border space-y-4 transition-all shadow-sm"
      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
    >
      {/* Header with 12h / 24h Format Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-900/10 dark:border-amber-100/10">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
            style={{ backgroundColor: theme.sacredMaroon }}
          >
            <Bell className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold font-serif" style={{ color: theme.textPrimary }}>
              {isHi ? 'दैनिक स्मरण सूचनाएँ (Push Notifications)' : isPb ? 'ਰੋਜ਼ਾਨਾ ਸਿਮਰਨ ਸੂਚਨਾਵਾਂ' : 'Daily Sadhana Push Notifications'}
            </h4>
            <p className="text-[11px] opacity-75" style={{ color: theme.textSecondary }}>
              {isHi
                ? 'साधकों के लिए सुबह-शाम नितनेम, आरती और ध्यान का पावन स्मरण'
                : isPb
                ? 'ਸਵੇਰ-ਸ਼ਾਮ ਨਿਤਨੇਮ ਤੇ ਧਿਆਨ ਦਾ ਪਾਵਨ ਚੇਤਾਵਨੀ ਸੰਦੇਸ਼'
                : 'Morning & Evening reminders for daily Nitnem, Aarti & Meditation'}
            </p>
          </div>
        </div>

        {/* 12-Hour / 24-Hour Format Switcher */}
        <div
          className="inline-flex items-center rounded-xl border p-0.5 shrink-0"
          style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
          role="group"
          aria-label="Time format"
        >
          {(['12h', '24h'] as const).map((fmt) => {
            const active = timeFormat === fmt;
            return (
              <button
                key={fmt}
                type="button"
                aria-pressed={active}
                onClick={() => handleToggleTimeFormat(fmt)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif transition cursor-pointer ${
                  active
                    ? 'bg-[#8B2500] text-white shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-amber-500/10'
                }`}
              >
                {fmt === '12h'
                  ? isHi
                    ? '12 घंटे (AM/PM)'
                    : isPb
                    ? '12 ਘੰਟੇ (AM/PM)'
                    : '12 Hr (AM/PM)'
                  : isHi
                  ? '24 घंटे'
                  : isPb
                  ? '24 ਘੰਟੇ'
                  : '24 Hr'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Instant Save Confirmation Pill */}
      {inlineChangeBadge && (
        <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-900 dark:text-emerald-200 text-xs font-bold font-serif flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{inlineChangeBadge}</span>
        </div>
      )}

      {/* Permission Status Bar */}
      <div
        className="flex items-center justify-between p-3 rounded-xl border text-xs gap-2"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {permission === 'granted' ? (
            <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          )}
          <span className="font-semibold truncate" style={{ color: theme.textPrimary }}>
            {permission === 'granted'
              ? isHi
                ? 'ब्राउज़र सूचना अनुमति सक्रिय है'
                : isPb
                ? 'ਬ੍ਰਾਊਜ਼ਰ ਨੋਟੀਫਿਕੇਸ਼ਨ ਕਿਰਿਆਸ਼ੀਲ ਹੈ'
                : 'Browser notifications enabled'
              : isHi
              ? 'स्थानीय इन-ऐप स्मरण व ध्वनि सक्रिय'
              : isPb
              ? 'ਇਨ-ਐਪ ਸਿਮਰਨ ਕਿਰਿਆਸ਼ੀਲ'
              : 'In-app chimes & local alerts active'}
          </span>
        </div>
        {permission !== 'granted' && !isIframe && (
          <button
            type="button"
            onClick={requestPermission}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-[#8B2500] text-white font-bold text-[11px] hover:bg-[#7C1D00] transition cursor-pointer shrink-0"
          >
            {isHi ? 'अनुमति दें' : isPb ? 'ਇਜਾਜ਼ਤ ਦਿਓ' : 'Grant'}
          </button>
        )}
      </div>



      {/* 1. Morning Reminder (प्रातः स्मरण) */}
      <div
        className="p-4 rounded-xl border space-y-3 transition-all"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
              <Sunrise className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-xs sm:text-sm block" style={{ color: theme.textPrimary }}>
                {isHi
                  ? '१. प्रातः स्मरण: अमृतवेला नितनेम व ध्यान'
                  : isPb
                  ? '੧. ਸਵੇਰ ਦਾ ਸਿਮਰਨ: ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਨਿਤਨੇਮ'
                  : '1. Morning: Amritvela Nitnem & Dhyan'}
              </span>
              <span className="text-[11px] opacity-80 block" style={{ color: theme.textSecondary }}>
                {morningEnabled
                  ? isHi
                    ? `सक्रिय · ${formatDisplayTime(morningTime, timeFormat)}`
                    : isPb
                    ? `ਸਰਗਰਮ · ${formatDisplayTime(morningTime, timeFormat)}`
                    : `Active · ${formatDisplayTime(morningTime, timeFormat)}`
                  : isHi
                  ? 'बंद (निष्क्रिय)'
                  : isPb
                  ? 'ਬੰਦ'
                  : 'Off'}
              </span>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={morningEnabled}
            aria-label={isHi ? 'प्रातः स्मरण चालू/बंद करें' : 'Toggle Morning Reminder'}
            onClick={(e) => {
              e.stopPropagation();
              const nextEnabled = !morningEnabled;
              commitChange(
                { morningEnabled: nextEnabled },
                nextEnabled
                  ? isHi
                    ? `✓ प्रातः स्मरण चालू (${formatDisplayTime(morningTime, timeFormat)})`
                    : isPb
                    ? `✓ ਸਵੇਰ ਸਿਮਰਨ ਚਾਲੂ (${formatDisplayTime(morningTime, timeFormat)})`
                    : `✓ Morning reminder ON (${formatDisplayTime(morningTime, timeFormat)})`
                  : isHi
                  ? '✓ प्रातः स्मरण बंद कर दिया गया'
                  : isPb
                  ? '✓ ਸਵੇਰ ਸਿਮਰਨ ਬੰਦ ਕੀਤਾ ਗਿਆ'
                  : '✓ Morning reminder turned OFF'
              );
            }}
            className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 flex items-center shrink-0 cursor-pointer ${
              morningEnabled ? 'bg-[#8B2500]' : 'bg-stone-300 dark:bg-zinc-600'
            }`}
          >
            <span
              className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${
                morningEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {morningEnabled &&
          renderTimeSelector('morning', morningTime, (nextTime) => {
            const safe = normalize24hTime(nextTime, '05:00');
            commitChange(
              { morningTime: safe },
              isHi
                ? `✓ प्रातः स्मरण समय सहेजा गया: ${formatDisplayTime(safe, timeFormat)}`
                : isPb
                ? `✓ ਸਵੇਰ ਸਿਮਰਨ ਸਮਾਂ ਸੁਰੱਖਿਅਤ: ${formatDisplayTime(safe, timeFormat)}`
                : `✓ Morning time saved: ${formatDisplayTime(safe, timeFormat)}`
            );
          })}
      </div>

      {/* 2. Evening Reminder (सायं स्मरण) */}
      <div
        className="p-4 rounded-xl border space-y-3 transition-all"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-orange-500/15 text-orange-700 flex items-center justify-center shrink-0">
              <Sunset className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-xs sm:text-sm block" style={{ color: theme.textPrimary }}>
                {isHi
                  ? '२. सायं स्मरण: संध्या आरती व नाम सुमिरन'
                  : isPb
                  ? '੨. ਸ਼ਾਮ ਦਾ ਸਿਮਰਨ: ਸੰਧਿਆ ਆਰਤੀ'
                  : '2. Evening: Sandhya Aarti & Simran'}
              </span>
              <span className="text-[11px] opacity-80 block" style={{ color: theme.textSecondary }}>
                {eveningEnabled
                  ? isHi
                    ? `सक्रिय · ${formatDisplayTime(eveningTime, timeFormat)}`
                    : isPb
                    ? `ਸਰਗਰਮ · ${formatDisplayTime(eveningTime, timeFormat)}`
                    : `Active · ${formatDisplayTime(eveningTime, timeFormat)}`
                  : isHi
                  ? 'बंद (निष्क्रिय)'
                  : isPb
                  ? 'ਬੰਦ'
                  : 'Off'}
              </span>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={eveningEnabled}
            aria-label={isHi ? 'सायं स्मरण चालू/बंद करें' : 'Toggle Evening Reminder'}
            onClick={(e) => {
              e.stopPropagation();
              const nextEnabled = !eveningEnabled;
              commitChange(
                { eveningEnabled: nextEnabled },
                nextEnabled
                  ? isHi
                    ? `✓ सायं स्मरण चालू (${formatDisplayTime(eveningTime, timeFormat)})`
                    : isPb
                    ? `✓ ਸ਼ਾਮ ਸਿਮਰਨ ਚਾਲੂ (${formatDisplayTime(eveningTime, timeFormat)})`
                    : `✓ Evening reminder ON (${formatDisplayTime(eveningTime, timeFormat)})`
                  : isHi
                  ? '✓ सायं स्मरण बंद कर दिया गया'
                  : isPb
                  ? '✓ ਸ਼ਾਮ ਸਿਮਰਨ ਬੰਦ ਕੀਤਾ ਗਿਆ'
                  : '✓ Evening reminder turned OFF'
              );
            }}
            className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 flex items-center shrink-0 cursor-pointer ${
              eveningEnabled ? 'bg-[#8B2500]' : 'bg-stone-300 dark:bg-zinc-600'
            }`}
          >
            <span
              className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${
                eveningEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {eveningEnabled &&
          renderTimeSelector('evening', eveningTime, (nextTime) => {
            const safe = normalize24hTime(nextTime, '19:00');
            commitChange(
              { eveningTime: safe },
              isHi
                ? `✓ सायं स्मरण समय सहेजा गया: ${formatDisplayTime(safe, timeFormat)}`
                : isPb
                ? `✓ ਸ਼ਾਮ ਸਿਮਰਨ ਸਮਾਂ ਸੁਰੱਖਿਅਤ: ${formatDisplayTime(safe, timeFormat)}`
                : `✓ Evening time saved: ${formatDisplayTime(safe, timeFormat)}`
            );
          })}
      </div>

      {/* Scheduled Alert Live Toast */}
      {activeScheduledNotice && (
        <div className="p-3 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold text-center shadow-lg flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{activeScheduledNotice}</span>
        </div>
      )}

      {/* Save Settings Action */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full min-h-[44px] py-3 px-4 rounded-xl text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-[0.98] shadow cursor-pointer"
          style={{ backgroundColor: savedSuccess ? '#15803d' : theme.sacredMaroon }}
        >
          {saving ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
            />
          ) : savedSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isHi ? 'स्मरण सेटिंग्स सुरक्षित हो गईं!' : isPb ? 'ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੀਆਂ ਗਈਆਂ!' : 'Reminders saved successfully!'}
              </span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>
                {isHi
                  ? 'स्मरण सेटिंग्स सुरक्षित करें (Save Reminders)'
                  : isPb
                  ? 'ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੋ'
                  : 'Save Reminder Settings'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Animated Confirmation Toast */}
      <AnimatePresence>
        {testAlertToast && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="p-2.5 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs text-center font-bold flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{testAlertToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
