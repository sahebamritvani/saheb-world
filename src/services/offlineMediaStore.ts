/**
 * Saheb World - 100% Offline Media Store & Asset Resolver
 * - Stores Admin-uploaded Images (auto-compressed WebP/JPEG max 1600px), Audio, and Video
 *   inside IndexedDB (`sahebworld_offline_media_db`), issuing `offline-media://<id>` URLs.
 * - Resolves `offline-media://`, `offline-blob://`, and bundled `/images/...` local assets
 *   zero-network for Web PWA & Android APK.
 * - Runs a one-time startup migration cleanup to purge any cached external Cloudinary URLs
 *   saved in localStorage or IndexedDB across all 60 slots.
 */

import { useEffect, useState } from 'react';
import { getOfflinePlayableUrl } from './offlineAudioCache';

export const OFFLINE_MEDIA_DB_NAME = 'sahebworld_offline_media_db';
export const OFFLINE_MEDIA_DB_VERSION = 1;
export const OFFLINE_MEDIA_STORE_NAME = 'media_files';
export const CLOUDINARY_MIGRATION_FLAG_KEY = 'sahebworld_cloudinary_migration_v1';

export type OfflineMediaKind = 'image' | 'audio' | 'video';

export interface OfflineMediaRecord {
  id: string;
  kind: OfflineMediaKind;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
  createdAt: number;
  blob: Blob;
}

export interface OfflineMediaSaveResult {
  id: string;
  mediaUrl: string;
  objectUrl: string;
  kind: OfflineMediaKind;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
}

export interface BundledLocalImageMeta {
  id: string;
  url: string;
  title: { hi: string; pb: string; en: string };
  category: string;
}

export const PRIMARY_APP_LOGO_PATH = '/images/saheb_world_logo_main.jpg';

export const BUNDLED_LOCAL_IMAGES: readonly BundledLocalImageMeta[] = [
  {
    id: 'local-charoyug-01',
    url: '/images/Charoyug_01.jpg',
    title: {
      hi: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
      en: 'Divine Manifestation Across Four Yugas',
    },
    category: 'चारों युग / मुख्य दर्शन',
  },
  {
    id: 'local-satguru-02',
    url: '/images/Satguru_ji_02.jpg',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन २',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨',
      en: 'Satguru Kabir Saheb Sacred Darshan 2',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-satguru-03',
    url: '/images/Satguru_ji_03.jpg',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ३',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩',
      en: 'Satguru Kabir Saheb Sacred Darshan 3',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-satguru-04',
    url: '/images/Satguruji_04.jpg',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ४',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪',
      en: 'Satguru Kabir Saheb Sacred Darshan 4',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-satguru-05',
    url: '/images/Satguru_ji_05.jpg',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ५',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫',
      en: 'Satguru Kabir Saheb Sacred Darshan 5',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-sahebji-20',
    url: '/images/Sahebji_20.jpg',
    title: {
      hi: 'संत परंपरा एवं आचार्य पावन स्वरूप',
      pb: 'ਸੰਤ ਪਰੰਪਰਾ ਤੇ ਆਚਾਰੀਆ ਪਾਵਨ ਸਰੂਪ',
      en: 'Acharya Parampara Sacred Portrait',
    },
    category: 'आचार्य परंपरा',
  },
  {
    id: 'local-ulta-variksh',
    url: '/images/Ulta_variksh.jpg',
    title: {
      hi: 'उल्टा वृक्ष (मूल सिद्धांत चित्रण)',
      pb: 'ਉਲਟਾ ਰੁੱਖ (ਮੂਲ ਸਿਧਾਂਤ ਚਿੱਤਰ)',
      en: 'Inverted Tree (Mool Siddhant Diagram)',
    },
    category: 'मूल सिद्धांत',
  },
  {
    id: 'local-logo-main',
    url: '/images/saheb_world_logo_main.jpg',
    title: {
      hi: 'साहेब वर्ल्ड मुख्य पावन प्रतीक चिन्ह',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਮੁੱਖ ਪਾਵਨ ਪ੍ਰਤੀਕ',
      en: 'Saheb World Official Emblem',
    },
    category: 'प्रतीक चिन्ह',
  },
  {
    id: 'local-seal-pb',
    url: '/images/seal_01.jpg',
    title: {
      hi: 'पावन राजमुद्रा (पंजाबी)',
      pb: 'ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਪੰਜਾਬੀ)',
      en: 'Sacred Seal (Punjabi)',
    },
    category: 'प्रमाणपत्र मुहर',
  },
  {
    id: 'local-seal-hi',
    url: '/images/seal_02.jpg',
    title: {
      hi: 'पावन राजमुद्रा (हिन्दी)',
      pb: 'ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਹਿੰਦੀ)',
      en: 'Sacred Seal (Hindi)',
    },
    category: 'प्रमाणपत्र मुहर',
  },
  {
    id: 'local-seal-en',
    url: '/images/seal_03.jpg',
    title: {
      hi: 'पावन राजमुद्रा (अंग्रेज़ी)',
      pb: 'ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਅੰਗਰੇਜ਼ੀ)',
      en: 'Sacred Seal (English)',
    },
    category: 'प्रमाणपत्र मुहर',
  },
] as const;

const objectUrlCache = new Map<string, string>();
const inFlightResolutions = new Map<string, Promise<string>>();

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB unavailable'));
    }
    const req = indexedDB.open(OFFLINE_MEDIA_DB_NAME, OFFLINE_MEDIA_DB_VERSION);
    req.onupgradeneeded = (ev) => {
      const db = (ev.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(OFFLINE_MEDIA_STORE_NAME)) {
        db.createObjectStore(OFFLINE_MEDIA_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open offline media DB'));
  });
}

async function putMediaRecord(record: OfflineMediaRecord): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readwrite');
    tx.objectStore(OFFLINE_MEDIA_STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to store offline media file'));
  });
}

async function getMediaRecord(id: string): Promise<OfflineMediaRecord | null> {
  try {
    const db = await openMediaDB();
    return new Promise((resolve) => {
      const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(OFFLINE_MEDIA_STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as OfflineMediaRecord) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export const getOfflineMediaRecord = getMediaRecord;

export async function deleteOfflineMedia(urlOrId: string): Promise<void> {
  const id = String(urlOrId || '').replace(/^offline-media:\/\//i, '').trim();
  if (!id) return;
  const cached = objectUrlCache.get(id);
  if (cached) {
    try {
      URL.revokeObjectURL(cached);
    } catch {}
    objectUrlCache.delete(id);
  }
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(OFFLINE_MEDIA_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

export async function listOfflineMediaEntries(): Promise<Array<Omit<OfflineMediaRecord, 'blob'>>> {
  try {
    const db = await openMediaDB();
    return new Promise((resolve) => {
      const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(OFFLINE_MEDIA_STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as OfflineMediaRecord[]) : [];
        resolve(
          rows
            .map(({ blob: _b, ...meta }) => meta)
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        );
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

/**
 * Compresses any uploaded image cleanly to WebP (or JPEG fallback) with max dimension 1600px.
 */
export async function compressOfflineImageBlob(
  file: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<{ blob: Blob; mimeType: string }> {
  if (file.type === 'image/svg+xml') {
    return { blob: file, mimeType: 'image/svg+xml' };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let targetW = img.naturalWidth || img.width || maxDimension;
        let targetH = img.naturalHeight || img.height || maxDimension;
        if (targetW > maxDimension || targetH > maxDimension) {
          const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
          targetW = Math.max(1, Math.round(targetW * ratio));
          targetH = Math.max(1, Math.round(targetH * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          return resolve({ blob: file, mimeType: file.type || 'image/jpeg' });
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const tryEncode = (mime: 'image/webp' | 'image/jpeg') => {
          canvas.toBlob(
            (encodedBlob) => {
              if (!encodedBlob || (mime === 'image/webp' && encodedBlob.type !== 'image/webp')) {
                if (mime === 'image/webp') {
                  tryEncode('image/jpeg');
                } else {
                  URL.revokeObjectURL(objectUrl);
                  resolve({ blob: file, mimeType: file.type || 'image/jpeg' });
                }
                return;
              }
              URL.revokeObjectURL(objectUrl);
              resolve({ blob: encodedBlob, mimeType: mime });
            },
            mime,
            quality
          );
        };

        tryEncode('image/webp');
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, mimeType: file.type || 'image/jpeg' });
    };
    img.src = objectUrl;
  });
}

export function detectOfflineMediaKind(file: File, forcedKind?: OfflineMediaKind): OfflineMediaKind {
  if (forcedKind) return forcedKind;
  const t = (file.type || '').toLowerCase();
  const n = (file.name || '').toLowerCase();
  if (t.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|flac|opus)$/i.test(n)) return 'audio';
  if (t.startsWith('video/') || /\.(mp4|webm|mov|m4v|mkv)$/i.test(n)) return 'video';
  return 'image';
}

/**
 * Saves an Image (auto-compressed WebP/JPEG max 1600px), Audio, or Video directly into IndexedDB
 * (`sahebworld_offline_media_db`) and returns an `offline-media://<id>` URI + active Blob URL.
 */
export async function saveOfflineMediaFile(
  file: File,
  forcedKind?: OfflineMediaKind
): Promise<OfflineMediaSaveResult> {
  const kind = detectOfflineMediaKind(file, forcedKind);
  let blobToStore: Blob = file;
  let mimeType = file.type || (kind === 'audio' ? 'audio/mpeg' : kind === 'video' ? 'video/mp4' : 'image/jpeg');

  if (kind === 'image') {
    const compressed = await compressOfflineImageBlob(file, 1600, 0.85);
    blobToStore = compressed.blob;
    mimeType = compressed.mimeType;
  }

  const rand = Math.random().toString(36).slice(2, 8);
  const id = `${kind}_${Date.now()}_${rand}`;
  const record: OfflineMediaRecord = {
    id,
    kind,
    mimeType,
    fileName: file.name || `${kind}_${id}`,
    sizeBytes: blobToStore.size,
    createdAt: Date.now(),
    blob: blobToStore,
  };

  await putMediaRecord(record);
  const objectUrl = URL.createObjectURL(blobToStore);
  objectUrlCache.set(id, objectUrl);

  return {
    id,
    mediaUrl: `offline-media://${id}`,
    objectUrl,
    kind,
    mimeType,
    fileName: record.fileName,
    sizeBytes: record.sizeBytes,
  };
}

/**
 * Maps any known or leftover Cloudinary URL to its bundled `/images/...` offline asset.
 * Non-Cloudinary URLs (`offline-media://`, `offline-blob://`, `/images/...`, `data:`, etc.) pass through unchanged.
 */
export function mapCloudinaryToLocalAsset(
  rawUrl: string | undefined | null,
  fallbackLocalPath = '/images/Charoyug_01.jpg'
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Explicitly rewrite broken 404 Satguru_ji_01 reference everywhere
  if (/Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)/i.test(trimmed)) {
    return '/images/Charoyug_01.jpg';
  }

  if (!/cloudinary\.com/i.test(trimmed)) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.includes('saheb_world_logo_main')) return '/images/saheb_world_logo_main.jpg';
  if (lower.includes('seal_01')) return '/images/seal_01.jpg';
  if (lower.includes('seal_02')) return '/images/seal_02.jpg';
  if (lower.includes('seal_03')) return '/images/seal_03.jpg';
  if (lower.includes('charoyug_01')) return '/images/Charoyug_01.jpg';
  if (lower.includes('satguru_ji_02')) return '/images/Satguru_ji_02.jpg';
  if (lower.includes('satguru_ji_03')) return '/images/Satguru_ji_03.jpg';
  if (lower.includes('satguruji_04') || lower.includes('satguru_ji_04')) return '/images/Satguruji_04.jpg';
  if (lower.includes('satguru_ji_05')) return '/images/Satguru_ji_05.jpg';
  if (lower.includes('sahebji_20')) return '/images/Sahebji_20.jpg';
  if (lower.includes('ulta_variksh')) return '/images/Ulta_variksh.jpg';

  // Placeholder / audio / video Cloudinary links have no offline image equivalent
  if (
    lower.includes('your-cloud') ||
    lower.includes('/video/upload/') ||
    /\.(mp4|webm|mov|mp3|wav|m4a|aac|ogg)(?:[?#]|$)/i.test(lower)
  ) {
    return '';
  }

  return fallbackLocalPath;
}

export function normalizeOfflineImageUrl(rawUrl: string | undefined | null): string {
  return mapCloudinaryToLocalAsset(rawUrl);
}

/**
 * Strips/replaces all embedded `res.cloudinary.com` or `*.cloudinary.com` URLs inside serialized JSON or strings.
 */
export function sanitizeSerializedCloudinaryStrings(text: string): string {
  if (!text || !/cloudinary\.com|cloudinary_image/i.test(text)) return text;
  const replacedUrls = text.replace(
    /https?:\/\/(?:[a-z0-9-]+\.)*cloudinary\.com\/[^\s"'<>\\)]+/gi,
    (matchedUrl) => mapCloudinaryToLocalAsset(matchedUrl)
  );
  return replacedUrls.replace(/"type"\s*:\s*"cloudinary_image"/gi, '"type": "local_image"');
}

export function getSyncOfflineMediaUrl(rawUrl: string | undefined | null): string {
  const mapped = mapCloudinaryToLocalAsset(rawUrl);
  if (!mapped) return '';
  if (mapped.startsWith('offline-media://')) {
    const id = mapped.slice('offline-media://'.length).trim();
    return objectUrlCache.get(id) || '';
  }
  return mapped;
}

export async function resolveOfflineMediaUrl(rawUrl: string | undefined | null): Promise<string> {
  const mapped = mapCloudinaryToLocalAsset(rawUrl);
  if (!mapped) return '';

  if (mapped.startsWith('offline-blob://')) {
    return (await getOfflinePlayableUrl(mapped)) || '';
  }

  if (!mapped.startsWith('offline-media://')) {
    return mapped;
  }

  const id = mapped.slice('offline-media://'.length).trim();
  if (!id) return '';

  const cached = objectUrlCache.get(id);
  if (cached) return cached;

  const existingPromise = inFlightResolutions.get(id);
  if (existingPromise) return existingPromise;

  const p = (async () => {
    try {
      const rec = await getMediaRecord(id);
      if (rec?.blob) {
        const objUrl = URL.createObjectURL(rec.blob);
        objectUrlCache.set(id, objUrl);
        return objUrl;
      }
      return '';
    } finally {
      inFlightResolutions.delete(id);
    }
  })();

  inFlightResolutions.set(id, p);
  return p;
}

/**
 * React hook resolving `offline-media://`, `offline-blob://`, local `/images/...`, and fallback URLs
 * seamlessly for offline <img>, <audio>, and <video> tags.
 */
export function useOfflineMediaUrl(
  rawUrl: string | undefined | null,
  fallbackUrl = '/images/Charoyug_01.jpg'
): string {
  const [resolved, setResolved] = useState<string>(() => {
    const sync = getSyncOfflineMediaUrl(rawUrl);
    if (sync) return sync;
    if (rawUrl && /^offline-(?:media|blob):\/\//i.test(rawUrl.trim())) return '';
    return fallbackUrl;
  });

  useEffect(() => {
    let active = true;
    const mapped = mapCloudinaryToLocalAsset(rawUrl);
    if (!mapped) {
      setResolved(fallbackUrl);
      return;
    }

    if (!/^offline-(?:media|blob):\/\//i.test(mapped)) {
      setResolved(mapped);
      return;
    }

    const sync = getSyncOfflineMediaUrl(mapped);
    if (sync) {
      setResolved(sync);
      return;
    }

    resolveOfflineMediaUrl(mapped)
      .then((blobUrl) => {
        if (!active) return;
        setResolved(blobUrl || fallbackUrl);
      })
      .catch(() => {
        if (active) setResolved(fallbackUrl);
      });

    return () => {
      active = false;
    };
  }, [rawUrl, fallbackUrl]);

  return resolved;
}

export function isValidOfflineAudioUrl(url: string | undefined | null): boolean {
  const s = String(url || '').trim();
  if (!s || /cloudinary\.com/i.test(s)) return false;
  return (
    s.startsWith('offline-media://') ||
    s.startsWith('offline-blob://') ||
    s.startsWith('data:audio/') ||
    s.startsWith('/') ||
    /^https?:\/\//i.test(s)
  );
}

export function isValidVideoMediaUrl(url: string | undefined | null): boolean {
  const s = String(url || '').trim();
  if (!s || /cloudinary\.com/i.test(s)) return false;
  if (s.startsWith('offline-media://') || s.startsWith('offline-blob://') || s.startsWith('data:video/')) {
    return true;
  }
  if (s.startsWith('/')) {
    return /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(s);
  }
  const cleanPath = s.split('?')[0].split('#')[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v)$/i.test(cleanPath);
}

function sanitizeUnknownObjectDeep(value: unknown): { changed: boolean; next: unknown } {
  if (typeof value === 'string') {
    if (/cloudinary\.com|cloudinary_image/i.test(value)) {
      const nextStr = sanitizeSerializedCloudinaryStrings(value);
      return { changed: nextStr !== value, next: nextStr };
    }
    return { changed: false, next: value };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const nextArr = value.map((item) => {
      const res = sanitizeUnknownObjectDeep(item);
      if (res.changed) changed = true;
      return res.next;
    });
    return { changed, next: changed ? nextArr : value };
  }
  if (value && typeof value === 'object') {
    let changed = false;
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === 'type' && v === 'cloudinary_image') {
        changed = true;
        nextObj[k] = 'local_image';
        continue;
      }
      const res = sanitizeUnknownObjectDeep(v);
      if (res.changed) changed = true;
      nextObj[k] = res.next;
    }
    return { changed, next: changed ? nextObj : value };
  }
  return { changed: false, next: value };
}

async function scrubIndexedDBStore(dbName: string, storeName: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    if (typeof indexedDB.databases === 'function') {
      const dbs = await indexedDB.databases();
      if (!dbs.some((d) => d.name === dbName)) return;
    }
    const db = await new Promise<IDBDatabase | null>((resolve) => {
      const req = indexedDB.open(dbName);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onupgradeneeded = () => {
        // Do not create empty DBs on migration pass
        try {
          req.transaction?.abort();
        } catch {}
        resolve(null);
      };
    });
    if (!db) return;
    if (!db.objectStoreNames.contains(storeName)) {
      db.close();
      return;
    }
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const rows = Array.isArray(getAllReq.result) ? getAllReq.result : [];
          for (const row of rows) {
            const res = sanitizeUnknownObjectDeep(row);
            if (res.changed) {
              try {
                store.put(res.next);
              } catch {}
            }
          }
        };
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      } catch {
        db.close();
        resolve();
      }
    });
  } catch {}
}

/**
 * Automatic one-time migration cleanup on startup:
 * Strips/replaces any leftover `cloudinary.com` URLs stored inside localStorage or IndexedDB
 * admin slots and cached media galleries with their clean local `/images/` equivalents.
 */
export async function runOneTimeCloudinaryMigrationCleanup(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(CLOUDINARY_MIGRATION_FLAG_KEY) === 'done') {
      return false;
    }

    let cleanedAny = false;
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) keys.push(key);
    }

    for (const key of keys) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw || !/cloudinary\.com|cloudinary_image/i.test(raw)) continue;
        const sanitized = sanitizeSerializedCloudinaryStrings(raw);
        if (sanitized !== raw) {
          localStorage.setItem(key, sanitized);
          cleanedAny = true;
        }
      } catch {}
    }

    await Promise.all([
      scrubIndexedDBStore('SahebWorldMasterDB', 'slots'),
      scrubIndexedDBStore('sahebworld_admin_injector_db', 'slots'),
      scrubIndexedDBStore('sahebworld_sacred_media', 'portraits'),
    ]);

    localStorage.setItem(CLOUDINARY_MIGRATION_FLAG_KEY, 'done');
    return cleanedAny;
  } catch {
    return false;
  }
}

export function formatOfflineMediaSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
