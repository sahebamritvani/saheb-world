import { Language } from '../types';
import { satyanaamAudio } from './audioDhun';

export type TimeFormatMode = '12h' | '24h';

export const SHOW_IN_APP_NOTIFICATION_EVENT = 'sahebworld:show-in-app-notification';

export const REMINDER_STORAGE_KEYS = {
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
  lastMorningAlert: 'sahebworld_last_morning_alert',
  lastEveningAlert: 'sahebworld_last_evening_alert',
  lastChintanAlert: 'sahebworld_last_chintan_alert',
  lastMantraAlert: 'sahebworld_last_mantra_alert',
};

export interface InAppNotificationPayload {
  id: string;
  title: string;
  body: string;
  timeLabel?: string;
  type?: 'morning' | 'evening' | 'chintan' | 'mantra' | 'info' | 'test';
  playChime?: boolean;
  systemNotify?: boolean;
}

export function normalize24hTime(val: string | null | undefined, fallback: string): string {
  if (!val || typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  const m = trimmed.match(/^([01]?[0-9]|2[0-3]):([0-5][0-9])$/);
  if (!m) return fallback;
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

export function parse24hParts(time24: string): {
  hour24: number;
  minute: number;
  hour12: number;
  period: 'AM' | 'PM';
} {
  const safe = normalize24hTime(time24, '05:00');
  const [hStr, mStr] = safe.split(':');
  const hour24 = Math.min(23, Math.max(0, parseInt(hStr, 10) || 0));
  const minute = Math.min(59, Math.max(0, parseInt(mStr, 10) || 0));
  const period: 'AM' | 'PM' = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour24, minute, hour12, period };
}

export function formatDisplayTime(time24: string, mode: TimeFormatMode): string {
  const { hour24, minute, hour12, period } = parse24hParts(time24);
  const mm = String(minute).padStart(2, '0');
  if (mode === '24h') {
    return `${String(hour24).padStart(2, '0')}:${mm}`;
  }
  return `${String(hour12).padStart(2, '0')}:${mm} ${period}`;
}

export function getLocalDateStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Triggers a reliable OS / Service Worker notification when permission is granted.
 * Always prefers ServiceWorkerRegistration.showNotification so Android Chrome / PWA works.
 */
async function sendSystemNotification(title: string, body: string, tag: string): Promise<void> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;

  const options: NotificationOptions = {
    body,
    icon: '/images/saheb_world_logo_main.webp',
    badge: '/images/saheb_world_logo_main.webp',
    tag,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return;
      }
    }
  } catch {
    // Fall back to direct Notification constructor below
  }

  try {
    new Notification(title, options);
  } catch {
    // Ignore on platforms restricting direct Notification constructor
  }
}

/**
 * Displays a sacred notification immediately inside the app AND via OS/SW notification if permitted.
 */
export function showSacredNotification(payload: Omit<InAppNotificationPayload, 'id'> & { id?: string }): void {
  if (typeof window === 'undefined') return;

  const detail: InAppNotificationPayload = {
    id: payload.id || `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: payload.title,
    body: payload.body,
    timeLabel: payload.timeLabel,
    type: payload.type || 'info',
    playChime: payload.playChime !== false,
    systemNotify: payload.systemNotify !== false,
  };

  if (detail.playChime) {
    try {
      satyanaamAudio.ringSatyanaamTripleChime();
    } catch {}
  }

  window.dispatchEvent(new CustomEvent<InAppNotificationPayload>(SHOW_IN_APP_NOTIFICATION_EVENT, { detail }));

  if (detail.systemNotify) {
    void sendSystemNotification(detail.title, detail.body, `saheb-world-${detail.type || 'reminder'}`);
  }
}

export function getScheduledReminderCopy(
  type: 'morning' | 'evening' | 'chintan' | 'mantra',
  language: Language
): { title: string; body: string } {
  const isHi = language === 'hi';
  const isPb = language === 'pb';

  if (type === 'morning') {
    return {
      title: isHi
        ? '॥ सत्यनाम ॥ प्रातः अमृतवेला नितनेम व ध्यान'
        : isPb
        ? '॥ ਸਤਯਨਾਮ ॥ ਸਵੇਰ ਅੰਮ੍ਰਿਤਵੇਲਾ ਨਿਤਨੇਮ ਤੇ ਧਿਆਨ'
        : '॥ Satyanaam ॥ Morning Nitnem & Dhyan',
      body: isHi
        ? 'उठ जाग मुसाफिर भोर भई, अब रैन कहाँ जो सोवत है।'
        : isPb
        ? 'ਉੱਠ ਜਾਗ ਮੁਸਾਫਿਰ ਭੋਰ ਭਈ, ਅਬ ਰੈਣ ਕਹਾਂ ਜੋ ਸੋਵਤ ਹੈ।'
        : 'Awaken to the sacred dawn for Nitnem and meditation.',
    };
  }
  if (type === 'evening') {
    return {
      title: isHi
        ? '॥ सत्यनाम ॥ सायं संध्या आरती व नाम सुमिरन'
        : isPb
        ? '॥ ਸਤਯਨਾਮ ॥ ਸ਼ਾਮ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਨਾਮ ਸਿਮਰਨ'
        : '॥ Satyanaam ॥ Evening Aarti & Simran',
      body: isHi
        ? 'सांझ भई दिन बीता, घट में जोत जगाओ।'
        : isPb
        ? 'ਸਾਂਝ ਭਈ ਦਿਨ ਬੀਤਾ, ਘਟ ਮੇਂ ਜੋਤ ਜਗਾਓ।'
        : 'Evening falls. Kindle the flame of devotion and Simran.',
    };
  }
  if (type === 'chintan') {
    return {
      title: isHi
        ? '॥ सत्यनाम ॥ पावन दैनिक चिंतन समय'
        : isPb
        ? '॥ ਸਤਯਨਾਮ ॥ ਪਾਵਨ ਰੋਜ਼ਾਨਾ ਚਿੰਤਨ ਸਮਾਂ'
        : '॥ Satyanaam ॥ Daily Contemplation Time',
      body: isHi
        ? 'आज का पावन दैनिक चिंतन एवं साखी स्वाध्याय पूर्ण करें।'
        : isPb
        ? 'ਅੱਜ ਦਾ ਪਾਵਨ ਰੋਜ਼ਾਨਾ ਚਿੰਤਨ ਅਤੇ ਸਾਖੀ ਸਵਾਧਿਆਏ ਪੂਰਾ ਕਰੋ।'
        : 'Time for your daily contemplation and sacred study.',
    };
  }
  return {
    title: isHi
      ? '॥ सत्यनाम ॥ नाम-सिमरन (मंत्र) ट्रैकर स्मरण'
      : isPb
      ? '॥ ਸਤਯਨਾਮ ॥ ਨਾਮ-ਸਿਮਰਨ (ਮੰਤਰ) ਯਾਦ-ਦਹਾਨੀ'
      : '॥ Satyanaam ॥ Mantra Tracker Reminder',
    body: isHi
      ? 'अपने आज के नाम-सिमरन (माला) का लक्ष्य पूर्ण करें।'
      : isPb
      ? 'ਆਪਣੇ ਅੱਜ ਦੇ ਨਾਮ-ਸਿਮਰਨ (ਮਾਲਾ) ਦਾ ਟੀਚਾ ਪੂਰਾ ਕਰੋ।'
      : 'Keep up with your daily mantra chanting goals.',
  };
}

/**
 * Checks localStorage-configured reminder schedules and dispatches any due reminder once per day.
 * Called globally from Layout so reminders work even when Settings Modal is closed.
 */
export function checkDueReminders(language: Language): void {
  if (typeof window === 'undefined') return;
  try {
    const now = new Date();
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const todayDateStr = getLocalDateStamp(now);
    const fmtRaw = localStorage.getItem(REMINDER_STORAGE_KEYS.timeFormat);
    const timeFormat: TimeFormatMode = fmtRaw === '24h' ? '24h' : '12h';

    const readBool = (key: string, fallback: boolean) => {
      const val = localStorage.getItem(key);
      return val === null ? fallback : val === 'true';
    };

    const legacyEnabledRaw = localStorage.getItem(REMINDER_STORAGE_KEYS.legacyEnabled);
    const defaultMorning = legacyEnabledRaw !== null ? legacyEnabledRaw === 'true' : true;
    const morningEnabled = readBool(REMINDER_STORAGE_KEYS.morningEnabled, defaultMorning);
    const morningTime = normalize24hTime(
      localStorage.getItem(REMINDER_STORAGE_KEYS.morningTime) || localStorage.getItem(REMINDER_STORAGE_KEYS.legacyTime),
      '05:00'
    );

    const eveningEnabled = readBool(REMINDER_STORAGE_KEYS.eveningEnabled, true);
    const eveningTime = normalize24hTime(localStorage.getItem(REMINDER_STORAGE_KEYS.eveningTime), '19:00');

    const chintanEnabled = readBool(REMINDER_STORAGE_KEYS.chintanEnabled, false);
    const chintanTime = normalize24hTime(localStorage.getItem(REMINDER_STORAGE_KEYS.chintanTime), '12:00');

    const mantraEnabled = readBool(REMINDER_STORAGE_KEYS.mantraEnabled, false);
    const mantraTime = normalize24hTime(localStorage.getItem(REMINDER_STORAGE_KEYS.mantraTime), '16:00');

    const schedule: Array<{
      type: 'morning' | 'evening' | 'chintan' | 'mantra';
      enabled: boolean;
      time: string;
      lastKey: string;
    }> = [
      { type: 'morning', enabled: morningEnabled, time: morningTime, lastKey: REMINDER_STORAGE_KEYS.lastMorningAlert },
      { type: 'evening', enabled: eveningEnabled, time: eveningTime, lastKey: REMINDER_STORAGE_KEYS.lastEveningAlert },
      { type: 'chintan', enabled: chintanEnabled, time: chintanTime, lastKey: REMINDER_STORAGE_KEYS.lastChintanAlert },
      { type: 'mantra', enabled: mantraEnabled, time: mantraTime, lastKey: REMINDER_STORAGE_KEYS.lastMantraAlert },
    ];

    for (const item of schedule) {
      if (!item.enabled || currentTimeStr !== item.time) continue;
      if (localStorage.getItem(item.lastKey) === todayDateStr) continue;
      localStorage.setItem(item.lastKey, todayDateStr);
      const copy = getScheduledReminderCopy(item.type, language);
      showSacredNotification({
        title: copy.title,
        body: copy.body,
        timeLabel: formatDisplayTime(item.time, timeFormat),
        type: item.type,
        playChime: true,
        systemNotify: true,
      });
    }
  } catch {
    // Ignore storage access errors gracefully
  }
}
