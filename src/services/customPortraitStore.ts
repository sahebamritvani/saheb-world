import { doc, onSnapshot, deleteDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { isAuthorizedAdminEmail } from './adminAuth';

export type DarshanObjectFit = 'contain' | 'cover';

export interface DarshanPortraitState {
  imageData: string | null;
  objectFit: DarshanObjectFit;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

interface StoredDarshanIdbRecord {
  imageBlob?: Blob | null;
  imageData: string | null;
  thumbnailData?: string | null;
  objectFit: DarshanObjectFit;
  updatedAt?: string | null;
  updatedBy?: string | null;
  fileName?: string;
  mimeType?: string;
}

const LOCAL_IMAGE_KEY = 'sahebworld_custom_darshan_image';
const LOCAL_HAS_CUSTOM_FLAG_KEY = 'saheb_slot14_has_custom_img';
const LOCAL_FIT_KEY = 'sahebworld_custom_darshan_fit';
const LOCAL_UPDATED_AT_KEY = 'sahebworld_custom_darshan_updated_at';
const IDB_NAME = 'sahebworld_sacred_media';
const IDB_STORE = 'config';
export const SLOT14_IDB_KEY = 'saheb_slot14_divine_darshan_img';
const LEGACY_IDB_KEY = 'darshan_portrait';
const SACRED_CONFIG_COLLECTION = 'sacred_config';
const DARSHAN_DOC_ID = 'darshan_portrait';
const MAX_FIRESTORE_DATA_URL_LENGTH = 700_000;
const MAX_LOCALSTORAGE_THUMB_LENGTH = 90_000;

type ImageListener = (image: string | null) => void;
type StateListener = (state: DarshanPortraitState) => void;

const imageListeners = new Set<ImageListener>();
const stateListeners = new Set<StateListener>();

let activeObjectUrl: string | null = null;
let activeBlobSignature: string | null = null;
let hasCustomImageInIdb = false;

function scheduleRevokeUrl(url: string | null): void {
  if (!url || !url.startsWith('blob:')) return;
  if (typeof window === 'undefined') return;
  window.setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {}
  }, 2500);
}

function resolveDisplayUrlFromBlob(blob: Blob | null | undefined, updatedAt?: string | null): string | null {
  if (!blob || !(blob instanceof Blob) || blob.size === 0 || typeof URL === 'undefined') {
    return null;
  }
  const sig = `${updatedAt || ''}:${blob.size}:${blob.type}`;
  if (activeObjectUrl && activeBlobSignature === sig) {
    return activeObjectUrl;
  }
  const prevUrl = activeObjectUrl;
  const nextUrl = URL.createObjectURL(blob);
  activeObjectUrl = nextUrl;
  activeBlobSignature = sig;
  if (prevUrl && prevUrl !== nextUrl) {
    scheduleRevokeUrl(prevUrl);
  }
  return nextUrl;
}

function isObsoleteSlot14Image(imageData?: string | null, fileName?: string | null): boolean {
  const combined = `${imageData || ''} ${fileName || ''}`;
  return /Charoyug_05_13924185|sm_charoyug_01|local-charoyug-01|charoyug-01/i.test(combined);
}

/**
 * Conservative visual signature check specifically matching the removed maroon 2x2 Charo-Yug poster
 * (4 corners + center cross all deep maroon + warm gold top header band). Never matches unrelated portraits.
 */
async function isRemovedMaroonCharoyugPoster(src: string | Blob | null | undefined): Promise<boolean> {
  if (!src || typeof document === 'undefined' || typeof Image === 'undefined') return false;
  return new Promise((resolve) => {
    const img = new Image();
    let tempUrl: string | null = null;
    const cleanup = () => {
      if (tempUrl) {
        try {
          URL.revokeObjectURL(tempUrl);
        } catch {}
      }
    };
    img.onload = () => {
      try {
        const w = 64;
        const h = 84;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          resolve(false);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const sample = (x: number, y: number) => {
          const d = ctx.getImageData(x, y, 1, 1).data;
          return { r: d[0], g: d[1], b: d[2] };
        };
        const isDeepMaroon = (p: { r: number; g: number; b: number }) =>
          p.r >= 55 && p.r <= 145 && p.g <= 55 && p.b <= 55 && p.r - p.g >= 35;

        const cornersMaroon =
          isDeepMaroon(sample(6, 8)) &&
          isDeepMaroon(sample(w - 7, 8)) &&
          isDeepMaroon(sample(6, h - 9)) &&
          isDeepMaroon(sample(w - 7, h - 9)) &&
          isDeepMaroon(sample(Math.floor(w / 2), Math.floor(h * 0.56)));

        const topGoldBar = sample(Math.floor(w / 2), Math.floor(h * 0.14));
        const hasWarmGoldBanner =
          topGoldBar.r >= 150 && topGoldBar.g >= 110 && topGoldBar.b <= 125;

        cleanup();
        resolve(cornersMaroon && hasWarmGoldBanner);
      } catch {
        cleanup();
        resolve(false);
      }
    };
    img.onerror = () => {
      cleanup();
      resolve(false);
    };
    if (src instanceof Blob) {
      tempUrl = URL.createObjectURL(src);
      img.src = tempUrl;
    } else {
      img.src = src;
    }
  });
}

function readLocalState(): DarshanPortraitState {
  if (typeof window === 'undefined') {
    return { imageData: null, objectFit: 'contain', updatedAt: null, updatedBy: null };
  }
  try {
    const rawImg = localStorage.getItem(LOCAL_IMAGE_KEY) || null;
    if (isObsoleteSlot14Image(rawImg)) {
      localStorage.removeItem(LOCAL_IMAGE_KEY);
      localStorage.removeItem(LOCAL_HAS_CUSTOM_FLAG_KEY);
    }
    const img = isObsoleteSlot14Image(rawImg) ? null : rawImg;
    const rawFit = localStorage.getItem(LOCAL_FIT_KEY);
    const objectFit: DarshanObjectFit = rawFit === 'cover' ? 'cover' : 'contain';
    const updatedAt = localStorage.getItem(LOCAL_UPDATED_AT_KEY) || null;
    return { imageData: img, objectFit, updatedAt, updatedBy: null };
  } catch {
    return { imageData: null, objectFit: 'contain', updatedAt: null, updatedBy: null };
  }
}

let currentState: DarshanPortraitState = readLocalState();
let cloudSyncInitialized = false;
let idbHydrationPromise: Promise<DarshanPortraitState> | null = null;

function writeLocalStorageThumbnailMirror(
  thumbnailOrDataUrl: string | null,
  objectFit: DarshanObjectFit,
  updatedAt?: string | null
) {
  if (typeof window === 'undefined') return;
  try {
    if (thumbnailOrDataUrl && !thumbnailOrDataUrl.startsWith('blob:')) {
      const compactThumb =
        thumbnailOrDataUrl.length <= MAX_LOCALSTORAGE_THUMB_LENGTH ? thumbnailOrDataUrl : null;
      if (compactThumb) {
        localStorage.setItem(LOCAL_IMAGE_KEY, compactThumb);
      }
      localStorage.setItem(LOCAL_HAS_CUSTOM_FLAG_KEY, 'true');
    } else if (thumbnailOrDataUrl) {
      localStorage.setItem(LOCAL_HAS_CUSTOM_FLAG_KEY, 'true');
    } else {
      localStorage.removeItem(LOCAL_IMAGE_KEY);
      localStorage.removeItem(LOCAL_HAS_CUSTOM_FLAG_KEY);
    }
    localStorage.setItem(LOCAL_FIT_KEY, objectFit || 'contain');
    if (updatedAt) {
      localStorage.setItem(LOCAL_UPDATED_AT_KEY, updatedAt);
    } else {
      localStorage.removeItem(LOCAL_UPDATED_AT_KEY);
    }
  } catch {
    // Quota fallback: flag + full blob/image in IndexedDB remain authoritative
    try {
      if (thumbnailOrDataUrl) {
        localStorage.setItem(LOCAL_HAS_CUSTOM_FLAG_KEY, 'true');
      } else {
        localStorage.removeItem(LOCAL_IMAGE_KEY);
        localStorage.removeItem(LOCAL_HAS_CUSTOM_FLAG_KEY);
      }
    } catch {}
  }
}

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const database = req.result;
      if (!database.objectStoreNames.contains(IDB_STORE)) {
        database.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function writeIndexedDBRecord(record: StoredDarshanIdbRecord): Promise<void> {
  try {
    const database = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(record, SLOT14_IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    database.close();
  } catch {
    // Graceful noop if IndexedDB blocked
  }
}

async function deleteIndexedDBRecord(): Promise<void> {
  try {
    const database = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.delete(SLOT14_IDB_KEY);
      store.delete(LEGACY_IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    database.close();
  } catch {
    // Graceful noop if IndexedDB blocked
  }
}

async function readIndexedDBRecord(): Promise<StoredDarshanIdbRecord | null> {
  try {
    const database = await openMediaDB();
    const result = await new Promise<StoredDarshanIdbRecord | null>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const primaryReq = store.get(SLOT14_IDB_KEY);
      primaryReq.onsuccess = () => {
        const primaryVal = primaryReq.result as StoredDarshanIdbRecord | undefined;
        if (primaryVal && (primaryVal.imageBlob || primaryVal.imageData || primaryVal.thumbnailData)) {
          resolve(primaryVal);
          return;
        }
        const legacyReq = store.get(LEGACY_IDB_KEY);
        legacyReq.onsuccess = () => {
          const legacyVal = legacyReq.result as StoredDarshanIdbRecord | undefined;
          if (legacyVal && (legacyVal.imageBlob || legacyVal.imageData || legacyVal.thumbnailData)) {
            resolve(legacyVal);
          } else {
            resolve(null);
          }
        };
        legacyReq.onerror = () => resolve(null);
      };
      primaryReq.onerror = () => reject(primaryReq.error);
    });
    database.close();
    return result;
  } catch {
    return null;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Blob read failed'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/data:([^;]+);/);
    const mime = mimeMatch?.[1] || 'image/jpeg';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch {
    return null;
  }
}

function createCompactThumbnailFromSource(src: string | Blob): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    let tempUrl: string | null = null;
    const cleanup = () => {
      if (tempUrl) {
        try {
          URL.revokeObjectURL(tempUrl);
        } catch {}
      }
    };
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          resolve(null);
          return;
        }
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || 320) * scale));
        const h = Math.max(1, Math.round((img.height || 320) * scale));
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const thumb = canvas.toDataURL('image/jpeg', 0.65);
        cleanup();
        resolve(thumb.length <= MAX_LOCALSTORAGE_THUMB_LENGTH ? thumb : null);
      } catch {
        cleanup();
        resolve(null);
      }
    };
    img.onerror = () => {
      cleanup();
      resolve(null);
    };
    if (src instanceof Blob) {
      tempUrl = URL.createObjectURL(src);
      img.src = tempUrl;
    } else {
      img.src = src;
    }
  });
}

function emitStateToListeners(next: DarshanPortraitState, dispatchDomEvents = true) {
  currentState = next;
  imageListeners.forEach((listener) => listener(next.imageData));
  stateListeners.forEach((listener) => listener(next));
  if (dispatchDomEvents && typeof window !== 'undefined') {
    try {
      window.dispatchEvent(
        new CustomEvent('saheb-slot-updated', { detail: { slotNumber: 14, slotId: 'slot-14-divine-darshan' } })
      );
      window.dispatchEvent(new Event('saheb-data-updated'));
    } catch {}
  }
}

/**
 * Checks IndexedDB (`saheb_slot14_divine_darshan_img`) FIRST and hydrates `currentState`.
 * Never falls back to default while a valid custom image exists in IndexedDB.
 */
export async function ensureDarshanPortraitHydratedFromIdb(forceNotify = false): Promise<DarshanPortraitState> {
  if (typeof window === 'undefined') return currentState;

  const runner = async (): Promise<DarshanPortraitState> => {
    const idbRecord = await readIndexedDBRecord();
    if (
      idbRecord &&
      isObsoleteSlot14Image(idbRecord.imageData || idbRecord.thumbnailData, idbRecord.fileName)
    ) {
      hasCustomImageInIdb = false;
      deleteIndexedDBRecord().catch(() => {});
      writeLocalStorageThumbnailMirror(null, currentState.objectFit, null);
      currentState = {
        imageData: null,
        objectFit: currentState.objectFit,
        updatedAt: null,
        updatedBy: null,
      };
      return currentState;
    }
    if (idbRecord && (idbRecord.imageBlob || idbRecord.imageData || idbRecord.thumbnailData)) {
      hasCustomImageInIdb = true;
      const resolvedUrl =
        resolveDisplayUrlFromBlob(idbRecord.imageBlob, idbRecord.updatedAt) ||
        idbRecord.imageData ||
        idbRecord.thumbnailData ||
        null;

      const resolvedFit: DarshanObjectFit = idbRecord.objectFit === 'cover' ? 'cover' : 'contain';
      const next: DarshanPortraitState = {
        imageData: resolvedUrl,
        objectFit: resolvedFit,
        updatedAt: idbRecord.updatedAt || currentState.updatedAt || null,
        updatedBy: idbRecord.updatedBy || 'local-admin',
      };

      const thumbToMirror =
        idbRecord.thumbnailData ||
        (idbRecord.imageData && idbRecord.imageData.length <= MAX_LOCALSTORAGE_THUMB_LENGTH
          ? idbRecord.imageData
          : null);
      writeLocalStorageThumbnailMirror(thumbToMirror || resolvedUrl, resolvedFit, next.updatedAt);

      // Ensure legacy record is promoted under canonical SLOT14_IDB_KEY
      writeIndexedDBRecord({
        ...idbRecord,
        objectFit: resolvedFit,
      }).catch(() => {});

      const changed =
        currentState.imageData !== next.imageData ||
        currentState.objectFit !== next.objectFit ||
        currentState.updatedAt !== next.updatedAt;
      currentState = next;
      if (changed || forceNotify) {
        imageListeners.forEach((l) => l(currentState.imageData));
        stateListeners.forEach((l) => l(currentState));
      }

      const checkSource = idbRecord.imageBlob || idbRecord.imageData || idbRecord.thumbnailData;
      if (checkSource) {
        isRemovedMaroonCharoyugPoster(checkSource).then((matched) => {
          if (matched) {
            resetAdminDarshanPortrait().catch(() => {});
          }
        }).catch(() => {});
      }
      return currentState;
    }

    hasCustomImageInIdb = false;
    return currentState;
  };

  if (!idbHydrationPromise || forceNotify) {
    idbHydrationPromise = runner();
  }
  return idbHydrationPromise;
}

function initCloudAndOfflineHydration() {
  if (cloudSyncInitialized || typeof window === 'undefined') return;
  cloudSyncInitialized = true;

  // 1. Check IndexedDB FIRST (instant permanent persistence across reloads/re-renders)
  const hydrationTask = ensureDarshanPortraitHydratedFromIdb(true).catch(() => currentState);

  // Cross-tab storage updates also re-verify IndexedDB first
  window.addEventListener('storage', (e: StorageEvent) => {
    if (
      !e.key ||
      e.key === LOCAL_HAS_CUSTOM_FLAG_KEY ||
      e.key === LOCAL_IMAGE_KEY ||
      e.key === LOCAL_FIT_KEY ||
      e.key === LOCAL_UPDATED_AT_KEY
    ) {
      ensureDarshanPortraitHydratedFromIdb(true).catch(() => {});
    }
  });

  // 2. Real-time Firestore sync ONLY after IndexedDB check completes
  try {
    const docRef = doc(db, SACRED_CONFIG_COLLECTION, DARSHAN_DOC_ID);
    onSnapshot(
      docRef,
      async (snapshot) => {
        await hydrationTask;
        if (!snapshot.exists()) {
          // Never wipe locally saved IndexedDB portrait when server doc is absent
          return;
        }
        const data = snapshot.data() as {
          imageData?: string;
          objectFit?: DarshanObjectFit;
          updatedAt?: { toDate?: () => Date } | string;
          updatedBy?: string;
        };
        if (
          data?.imageData &&
          (isObsoleteSlot14Image(data.imageData) ||
            (data.imageData.startsWith('data:image/') &&
              (await isRemovedMaroonCharoyugPoster(data.imageData))))
        ) {
          if (isFirebaseAdminSessionActive()) {
            deleteDoc(docRef).catch(() => {});
          }
          resetAdminDarshanPortrait().catch(() => {});
          return;
        }
        if (data?.imageData && typeof data.imageData === 'string') {
          const parsedFit: DarshanObjectFit = data.objectFit === 'cover' ? 'cover' : 'contain';
          const updatedAtStr =
            typeof data.updatedAt === 'string'
              ? data.updatedAt
              : data.updatedAt && typeof (data.updatedAt as any).toDate === 'function'
                ? (data.updatedAt as any).toDate().toISOString()
                : new Date().toISOString();

          const localTs = currentState.updatedAt ? Date.parse(currentState.updatedAt) : 0;
          const serverTs = updatedAtStr ? Date.parse(updatedAtStr) : 0;
          if (hasCustomImageInIdb && currentState.imageData && localTs >= serverTs) {
            return;
          }

          const blob = dataUrlToBlob(data.imageData);
          const thumb = await createCompactThumbnailFromSource(data.imageData);
          const nextState: DarshanPortraitState = {
            imageData: data.imageData,
            objectFit: parsedFit,
            updatedAt: updatedAtStr,
            updatedBy: data.updatedBy || null,
          };
          hasCustomImageInIdb = true;
          writeLocalStorageThumbnailMirror(thumb || data.imageData, parsedFit, updatedAtStr);
          await writeIndexedDBRecord({
            imageBlob: blob,
            imageData: data.imageData,
            thumbnailData: thumb,
            objectFit: parsedFit,
            updatedAt: updatedAtStr,
            updatedBy: data.updatedBy || null,
          });
          emitStateToListeners(nextState, true);
        }
      },
      (error) => {
        // Non-fatal: keep IndexedDB portrait intact
        handleFirestoreError(error, OperationType.GET, `${SACRED_CONFIG_COLLECTION}/${DARSHAN_DOC_ID}`);
      }
    );
  } catch {
    // Non-fatal fallback to IndexedDB/localStorage cache
  }
}

if (typeof window !== 'undefined') {
  initCloudAndOfflineHydration();
}

export const getCustomDarshanImage = (): string | null => {
  return currentState.imageData;
};

export const getCustomDarshanState = (): DarshanPortraitState => {
  return currentState;
};

export const getDarshanObjectFit = (): DarshanObjectFit => {
  return currentState.objectFit;
};

export async function compressDarshanImage(file: File | Blob): Promise<string> {
  const rawDataUrl = await blobToDataUrl(file);

  if (
    rawDataUrl.length <= 450_000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,/.test(rawDataUrl)
  ) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      const dimensionSteps = [1080, 900, 760, 640, 480];
      const qualities = [0.85, 0.76, 0.66, 0.54, 0.44];

      for (const maxDim of dimensionSteps) {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const targetW = Math.max(1, Math.round((img.width || 800) * scale));
        const targetH = Math.max(1, Math.round((img.height || 800) * scale));
        canvas.width = targetW;
        canvas.height = targetH;
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        for (const q of qualities) {
          const jpegUrl = canvas.toDataURL('image/jpeg', q);
          if (jpegUrl.length <= MAX_FIRESTORE_DATA_URL_LENGTH) {
            resolve(jpegUrl);
            return;
          }
        }
      }

      resolve(rawDataUrl);
    };
    img.onerror = () => reject(new Error('Invalid image file'));
    img.src = rawDataUrl;
  });
}

export interface PublishResult {
  savedLocally: boolean;
  syncedToCloud: boolean;
  needsGoogleAdminSignIn?: boolean;
  error?: string;
}

export function isFirebaseAdminSessionActive(): boolean {
  const user = auth?.currentUser;
  return !!(user?.email && user.emailVerified && isAuthorizedAdminEmail(user.email));
}

export async function publishAdminDarshanPortrait(
  fileOrDataUrl: File | Blob | string,
  objectFit: DarshanObjectFit = currentState.objectFit
): Promise<PublishResult> {
  const updatedAt = new Date().toISOString();
  const updatedBy = auth?.currentUser?.email || 'local-admin';

  let imageBlob: Blob | null = null;
  let storedDataUrl: string | null = null;
  let fileName: string | undefined;
  let mimeType: string | undefined;

  if (fileOrDataUrl instanceof Blob) {
    imageBlob = fileOrDataUrl;
    mimeType = fileOrDataUrl.type || 'image/jpeg';
    if ('name' in fileOrDataUrl && typeof (fileOrDataUrl as File).name === 'string') {
      fileName = (fileOrDataUrl as File).name;
    }
    try {
      storedDataUrl = await compressDarshanImage(fileOrDataUrl);
    } catch {
      storedDataUrl = await blobToDataUrl(fileOrDataUrl).catch(() => null);
    }
  } else if (typeof fileOrDataUrl === 'string' && /^data:image\//i.test(fileOrDataUrl)) {
    storedDataUrl = fileOrDataUrl;
    imageBlob = dataUrlToBlob(fileOrDataUrl);
    mimeType = imageBlob?.type;
  } else {
    return {
      savedLocally: false,
      syncedToCloud: false,
      error: 'Invalid image format.',
    };
  }

  const thumbnailData =
    (await createCompactThumbnailFromSource(imageBlob || storedDataUrl || '')) ||
    (storedDataUrl && storedDataUrl.length <= MAX_LOCALSTORAGE_THUMB_LENGTH ? storedDataUrl : null);

  const displayUrl =
    resolveDisplayUrlFromBlob(imageBlob, updatedAt) ||
    storedDataUrl ||
    thumbnailData;

  if (!displayUrl) {
    return {
      savedLocally: false,
      syncedToCloud: false,
      error: 'Unable to store portrait image.',
    };
  }

  const recordToPersist: StoredDarshanIdbRecord = {
    imageBlob,
    imageData: storedDataUrl,
    thumbnailData,
    objectFit,
    updatedAt,
    updatedBy,
    ...(fileName ? { fileName } : {}),
    ...(mimeType ? { mimeType } : {}),
  };

  hasCustomImageInIdb = true;
  await writeIndexedDBRecord(recordToPersist);
  writeLocalStorageThumbnailMirror(thumbnailData || storedDataUrl || displayUrl, objectFit, updatedAt);

  emitStateToListeners(
    {
      imageData: displayUrl,
      objectFit,
      updatedAt,
      updatedBy,
    },
    true
  );

  const cloudSafeDataUrl =
    storedDataUrl &&
    storedDataUrl.length <= 750_000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(storedDataUrl)
      ? storedDataUrl
      : thumbnailData;

  if (!isFirebaseAdminSessionActive() || !cloudSafeDataUrl) {
    return {
      savedLocally: true,
      syncedToCloud: false,
      needsGoogleAdminSignIn: !isFirebaseAdminSessionActive(),
    };
  }

  try {
    const docRef = doc(db, SACRED_CONFIG_COLLECTION, DARSHAN_DOC_ID);
    await setDoc(docRef, {
      imageData: cloudSafeDataUrl,
      objectFit,
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser!.email!,
    });
    return { savedLocally: true, syncedToCloud: true };
  } catch (error: any) {
    handleFirestoreError(error, OperationType.WRITE, `${SACRED_CONFIG_COLLECTION}/${DARSHAN_DOC_ID}`);
    return {
      savedLocally: true,
      syncedToCloud: false,
      error: error?.message || 'Cloud sync failed',
    };
  }
}

export async function updateAdminDarshanObjectFit(objectFit: DarshanObjectFit): Promise<PublishResult> {
  const existingRecord = await readIndexedDBRecord();
  const updatedAt = new Date().toISOString();
  const nextState: DarshanPortraitState = {
    ...currentState,
    objectFit,
    updatedAt,
  };

  if (existingRecord && (existingRecord.imageBlob || existingRecord.imageData || existingRecord.thumbnailData)) {
    await writeIndexedDBRecord({
      ...existingRecord,
      objectFit,
      updatedAt,
    });
    writeLocalStorageThumbnailMirror(
      existingRecord.thumbnailData || currentState.imageData,
      objectFit,
      updatedAt
    );
  } else {
    writeLocalStorageThumbnailMirror(currentState.imageData, objectFit, updatedAt);
  }

  emitStateToListeners(nextState, true);

  if (!currentState.imageData) {
    return { savedLocally: true, syncedToCloud: false };
  }

  const cloudImage =
    existingRecord?.imageData && existingRecord.imageData.length <= 750_000
      ? existingRecord.imageData
      : existingRecord?.thumbnailData || null;

  if (!isFirebaseAdminSessionActive() || !cloudImage) {
    return {
      savedLocally: true,
      syncedToCloud: false,
      needsGoogleAdminSignIn: !isFirebaseAdminSessionActive(),
    };
  }

  try {
    const docRef = doc(db, SACRED_CONFIG_COLLECTION, DARSHAN_DOC_ID);
    await setDoc(docRef, {
      imageData: cloudImage,
      objectFit,
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser!.email!,
    });
    return { savedLocally: true, syncedToCloud: true };
  } catch (error: any) {
    handleFirestoreError(error, OperationType.UPDATE, `${SACRED_CONFIG_COLLECTION}/${DARSHAN_DOC_ID}`);
    return { savedLocally: true, syncedToCloud: false, error: error?.message };
  }
}

export async function resetAdminDarshanPortrait(): Promise<PublishResult> {
  hasCustomImageInIdb = false;
  if (activeObjectUrl) {
    scheduleRevokeUrl(activeObjectUrl);
    activeObjectUrl = null;
    activeBlobSignature = null;
  }

  await deleteIndexedDBRecord();
  writeLocalStorageThumbnailMirror(null, currentState.objectFit, null);

  emitStateToListeners(
    {
      imageData: null,
      objectFit: currentState.objectFit,
      updatedAt: null,
      updatedBy: null,
    },
    true
  );

  if (!isFirebaseAdminSessionActive()) {
    return { savedLocally: true, syncedToCloud: false, needsGoogleAdminSignIn: true };
  }

  try {
    const docRef = doc(db, SACRED_CONFIG_COLLECTION, DARSHAN_DOC_ID);
    await deleteDoc(docRef);
    return { savedLocally: true, syncedToCloud: true };
  } catch (error: any) {
    handleFirestoreError(error, OperationType.DELETE, `${SACRED_CONFIG_COLLECTION}/${DARSHAN_DOC_ID}`);
    return { savedLocally: true, syncedToCloud: false, error: error?.message };
  }
}

export const setCustomDarshanImage = (dataUrl: string | null) => {
  if (dataUrl === null) {
    resetAdminDarshanPortrait().catch(() => {});
  } else {
    publishAdminDarshanPortrait(dataUrl, currentState.objectFit).catch(() => {});
  }
};

export const subscribeToCustomPortrait = (listener: ImageListener) => {
  initCloudAndOfflineHydration();
  imageListeners.add(listener);
  return () => {
    imageListeners.delete(listener);
  };
};

export const subscribeToCustomPortraitState = (listener: StateListener) => {
  initCloudAndOfflineHydration();
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
};

export async function readDarshanPortraitFromIdb(): Promise<DarshanPortraitState | null> {
  const rec = await readIndexedDBRecord();
  if (!rec) return null;
  let exportImageData = rec.imageData || null;
  if (!exportImageData && rec.imageBlob instanceof Blob && rec.imageBlob.size > 0) {
    exportImageData = await blobToDataUrl(rec.imageBlob).catch(() => rec.thumbnailData || null);
  }
  if (!exportImageData && rec.thumbnailData) {
    exportImageData = rec.thumbnailData;
  }
  if (!exportImageData) return null;
  return {
    imageData: exportImageData,
    objectFit: rec.objectFit === 'cover' ? 'cover' : 'contain',
    updatedAt: rec.updatedAt || null,
    updatedBy: rec.updatedBy || null,
  };
}

export async function restoreDarshanPortraitFromBackup(
  state: DarshanPortraitState | null | undefined
): Promise<boolean> {
  if (!state || !state.imageData || typeof state.imageData !== 'string') {
    return false;
  }
  const objectFit: DarshanObjectFit = state.objectFit === 'cover' ? 'cover' : 'contain';
  const updatedAt = state.updatedAt || new Date().toISOString();
  const updatedBy = state.updatedBy || 'backup-restore';
  const imageBlob = dataUrlToBlob(state.imageData);
  const thumbnailData = await createCompactThumbnailFromSource(imageBlob || state.imageData);
  const displayUrl =
    resolveDisplayUrlFromBlob(imageBlob, updatedAt) ||
    state.imageData;

  hasCustomImageInIdb = true;
  await writeIndexedDBRecord({
    imageBlob,
    imageData: state.imageData,
    thumbnailData,
    objectFit,
    updatedAt,
    updatedBy,
  });
  writeLocalStorageThumbnailMirror(thumbnailData || state.imageData, objectFit, updatedAt);

  emitStateToListeners(
    {
      imageData: displayUrl,
      objectFit,
      updatedAt,
      updatedBy,
    },
    true
  );
  return true;
}
