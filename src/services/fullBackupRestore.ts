import {
  ADMIN_GRANTH_SLOTS,
  AdminGranthSlotId,
  getNitnemCompositeKey,
  inferNitnemScopeForEntry,
  injectSlotJson,
  migrateNitnemSlotRawJson,
  normalizeNitnemTitleLoose,
  sortItemsAscending,
  syncAdminSlotsMemoryFromMasterStore,
} from './adminSlotInjectorStore';
import {
  DarshanPortraitState,
  getCustomDarshanState,
  readDarshanPortraitFromIdb,
  restoreDarshanPortraitFromBackup,
} from './customPortraitStore';
import {
  SacredMediaItem,
  getSacredMediaCache,
  refreshLiveSacredMediaFromFirestore,
  restoreSacredMediaCacheFromBackup,
} from './sacredMediaService';
import {
  RAW_CLEARED_TOMBSTONE,
  SAHEB_59_SLOTS,
  SAHEB_LEGACY_CONSOLIDATED_KEY,
  SAHEB_LEGACY_SLOT_PREFIX,
  SAHEB_LOCAL_STORAGE_KEY,
  SlotStorageRecord,
  batchRestoreSlotRecords,
  deduplicateSlotRawItems,
  emitSlotUpdatedEvents,
  extractRawItemsFromJson,
  getAllSlotRecordsSnapshot,
  getSlotRecord,
  hydrateSahebMasterStore,
  purifyCommentaryText,
  purgeAllSlotsData,
  resolveCanonicalSlotId,
  resolveSlotNumber,
  sanitizeRawPayloadTags,
  sortSlotShabadsNumerically,
} from '../utils/sahebDataStore';
import bundledSahebWorldBackup from '../data/saheb-world-backup.json';
import { mergeDeletedMediaIds } from '../utils/deletedMediaIds';

const LEGACY_ADMIN_IDB_NAME = 'sahebworld_admin_injector_db';
const GALLERY_IDB_NAME = 'sahebworld_divya_gallery_db';
const GALLERY_IDB_STORE = 'gallery_images';
const GALLERY_LS_KEY = 'sahebworld_divya_gallery_v1';
const WALLPAPER_PHOTO_LS_KEY = 'sahebworld_custom_wallpaper_photo';
const LAST_READ_NITNEM_LS_KEY = 'sahebworld_last_read_nitnem';

export interface GalleryBackupItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  sacredSvgType?: 'lotus' | 'jyoti' | 'satyalok' | 'chouka';
  source: 'local' | 'cloud' | 'injected' | 'builtin';
  createdAt: number;
}

export interface SahebWorldFullBackupPayload {
  app: 'Saheb World';
  schemaVersion: 2;
  exportedAt: string;
  totalCanonicalSlots: number;
  slots: Record<string, SlotStorageRecord>;
  nitnem: {
    slotId: 'slot-1-nitnem';
    rawJson: string;
    overrides: Record<string, Record<string, unknown>>;
    deletedIds: string[];
    deletedKeys?: string[];
    chapters: Record<string, unknown>[];
    lastRead: string | null;
  };
  images: {
    darshanPortrait: DarshanPortraitState | null;
    divyaGallery: GalleryBackupItem[];
    customWallpaperPhoto: string | null;
    sacredMediaImages: SacredMediaItem[];
  };
  localStorage: Record<string, string>;
}

export interface BackupStatsSummary {
  slotsCount: number;
  nitnemChaptersCount: number;
  imagesCount: number;
  localStorageKeysCount: number;
}

export interface RestoreBackupResult {
  ok: boolean;
  errorHi?: string;
  errorPb?: string;
  errorEn?: string;
  summary: {
    slotsRestored: number;
    nitnemChaptersRestored: number;
    imagesRestored: number;
    localStorageKeysRestored: number;
    itemsRestored?: number;
    deletedKeysRestored?: number;
  };
  messageHi: string;
  messagePb: string;
  messageEn: string;
}

const REDUNDANT_LS_EXACT_KEYS = new Set([
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_LEGACY_CONSOLIDATED_KEY,
 'sahebworld_custom_darshan_image',
  GALLERY_LS_KEY,
  WALLPAPER_PHOTO_LS_KEY,
]);

const ARRAY_MERGE_LS_KEYS = new Set([
 'sahebworld_diary_entries',
 'sahebworld_sacred_bookmarks',
 'sahebworld_custom_dhun_playlists',
 'saheb_leelas_read',
]);

function extractItemTitleText(item: Record<string, unknown>): string {
  const raw = item.title ?? item.question ?? item.name ?? item.heading ?? '';
  if (typeof raw === 'string') return raw.trim();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const o = raw as Record<string, unknown>;
    return String(o.hi ?? o.hindi ?? o.pb ?? o.en ?? '').trim();
  }
  return '';
}

function extractItemFirstLine(item: Record<string, unknown>): string {
  if (Array.isArray(item.lines) && item.lines.length > 0) {
    return String(item.lines[0] ?? '').trim();
  }
  if (item.lines && typeof item.lines === 'object' && !Array.isArray(item.lines)) {
    const hi = (item.lines as Record<string, unknown>).hi;
    if (Array.isArray(hi) && hi.length > 0) return String(hi[0] ?? '').trim();
  }
  if (Array.isArray(item.moolDevanagari) && item.moolDevanagari.length > 0) {
    return String(item.moolDevanagari[0] ?? '').trim();
  }
  if (typeof item.content === 'string') {
    return item.content.split('\n')[0]?.trim() || '';
  }
  return '';
}

function normalizeLooseText(val: string): string {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}




async function readLegacyGranthSlotsStore(): Promise<Record<string, { rawJson: string; updatedAt: number; itemCount: number }>> {
  const result: Record<string, { rawJson: string; updatedAt: number; itemCount: number }> = {};
  if (typeof window === 'undefined' || !('indexedDB' in window)) return result;

  const db = await new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = window.indexedDB.open(LEGACY_ADMIN_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const database = req.result;
        if (!database.objectStoreNames.contains('granth_slots')) {
          database.createObjectStore('granth_slots');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  if (!db) return result;
  try {
    if (db.objectStoreNames.contains('granth_slots')) {
      await new Promise<void>((resolve) => {
        const tx = db.transaction('granth_slots', 'readonly');
        const req = tx.objectStore('granth_slots').openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            const key = String(cursor.key);
            const val = cursor.value as { rawJson?: string; updatedAt?: number; itemCount?: number } | undefined;
            if (val && typeof val.rawJson === 'string' && val.rawJson.trim()) {
              result[key] = {
                rawJson: val.rawJson,
                updatedAt: typeof val.updatedAt === 'number' ? val.updatedAt : Date.now(),
                itemCount: typeof val.itemCount === 'number' ? val.itemCount : 1,
              };
            }
            cursor.continue();
          } else {
            resolve();
          }
        };
        req.onerror = () => resolve();
      });
    }
  } catch {
  } finally {
    db.close();
  }
  return result;
}

function openGalleryDbSafe(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(GALLERY_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(GALLERY_IDB_STORE)) {
          db.createObjectStore(GALLERY_IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function deduplicateGalleryItems(items: GalleryBackupItem[]): GalleryBackupItem[] {
  const seenIds = new Set<string>();
  const seenFingerprints = new Set<string>();
  const out: GalleryBackupItem[] = [];

  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    const id = String(it.id || '').trim();
    const imgKey = it.imageUrl ? `${normalizeLooseText(it.title)}::${it.imageUrl.slice(0, 120)}::${it.imageUrl.length}` : '';
    if (id && seenIds.has(id)) continue;
    if (imgKey && seenFingerprints.has(imgKey)) continue;
    if (id) seenIds.add(id);
    if (imgKey) seenFingerprints.add(imgKey);
    out.push({
      ...it,
      id: id || `gal-local-${it.createdAt || Date.now()}-${out.length + 1}`,
      title: String(it.title || 'पावन दर्शन चित्र'),
      source: it.source || 'local',
      createdAt: typeof it.createdAt === 'number' ? it.createdAt : Date.now(),
    });
  }

  return out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

async function readAllGalleryImagesFromStorage(): Promise<GalleryBackupItem[]> {
  const collected: GalleryBackupItem[] = [];
  const db = await openGalleryDbSafe();
  if (db) {
    try {
      const rows = await new Promise<GalleryBackupItem[]>((resolve) => {
        const tx = db.transaction(GALLERY_IDB_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_IDB_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      });
      collected.push(...rows);
    } catch {
    } finally {
      db.close();
    }
  }
  try {
    const raw = localStorage.getItem(GALLERY_LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        collected.push(...parsed);
      }
    }
  } catch {}
  return deduplicateGalleryItems(collected);
}

async function restoreGalleryImagesToStorage(incoming: GalleryBackupItem[]): Promise<number> {
  if (!Array.isArray(incoming) || incoming.length === 0) return 0;
  const existing = await readAllGalleryImagesFromStorage();
  // Incoming items override matching IDs while keeping unique existing ones
  const byId = new Map<string, GalleryBackupItem>();
  for (const item of existing) {
    if (item?.id) byId.set(item.id, item);
  }
  for (const item of incoming) {
    if (item && typeof item === 'object' && item.id) {
      byId.set(item.id, item);
    }
  }
  const merged = deduplicateGalleryItems([...Array.from(byId.values()), ...incoming]);

  const db = await openGalleryDbSafe();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(GALLERY_IDB_STORE, 'readwrite');
        const store = tx.objectStore(GALLERY_IDB_STORE);
        for (const item of merged) {
          store.put(item);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
    } finally {
      db.close();
    }
  }

  try {
    localStorage.setItem(GALLERY_LS_KEY, JSON.stringify(merged.slice(0, 60)));
  } catch {}

  return incoming.length;
}

export async function getBackupPreviewCounts(): Promise<BackupStatsSummary> {
  const snapshotRecords = getAllSlotRecordsSnapshot();
  const activeSlots = snapshotRecords.filter(
    (r) =>
      Boolean(r.rawJson && r.rawJson.trim()) ||
      Object.keys(r.overrides || {}).length > 0 ||
      (r.deletedIds?.length || 0) > 0 ||
      (r.deletedKeys?.length || 0) > 0
  );
  const slot1 = getSlotRecord(1);
  const nitnemChaptersCount = slot1?.rawJson ? extractRawItemsFromJson(slot1.rawJson).length : 0;
  const galleryItems = await readAllGalleryImagesFromStorage();
  const bundledGallery = Array.isArray(bundledSahebWorldBackup.images?.divyaGallery)
    ? (bundledSahebWorldBackup.images.divyaGallery as GalleryBackupItem[])
    : [];
  const mergedGallery = deduplicateGalleryItems([...galleryItems, ...bundledGallery]);
  const darshanPortrait = getCustomDarshanState();
  const hasWallpaper = Boolean(typeof window !== 'undefined' && localStorage.getItem(WALLPAPER_PHOTO_LS_KEY));
  const liveMedia = await refreshLiveSacredMediaFromFirestore().catch(() => getSacredMediaCache());
  const sacredMediaImgs = liveMedia.filter((m) => m.mediaType === 'image');
  const imagesCount =
    mergedGallery.length +
    (darshanPortrait?.imageData ? 1 : 0) +
    (hasWallpaper ? 1 : 0) +
    sacredMediaImgs.length;
  const localStorageKeysCount = typeof window !== 'undefined' ? window.localStorage.length : 0;

  return {
    slotsCount: activeSlots.length,
    nitnemChaptersCount,
    imagesCount,
    localStorageKeysCount,
  };
}

export async function buildFullSahebWorldBackup(): Promise<{
  payload: SahebWorldFullBackupPayload;
  stats: BackupStatsSummary;
}> {
  await hydrateSahebMasterStore();

  // Merge memory store + legacy granth_slots IDB so nothing is missed
  const slotsMap = new Map<number, SlotStorageRecord>();
  for (const rec of getAllSlotRecordsSnapshot()) {
    slotsMap.set(rec.slotNumber, rec);
  }

  const legacyGranthSlots = await readLegacyGranthSlotsStore();
  for (const [key, env] of Object.entries(legacyGranthSlots)) {
    const slotNum = resolveSlotNumber(key);
    if (!slotNum) continue;
    const slotId = SAHEB_59_SLOTS.find((s) => s.slotNumber === slotNum)?.slotId || `slot-${slotNum}`;
    const existing = slotsMap.get(slotNum);
    const incomingItems = extractRawItemsFromJson(env.rawJson);
    if (!existing) {
      slotsMap.set(slotNum, {
        slotNumber: slotNum,
        slotId,
        rawJson: env.rawJson,
        overrides: {},
        deletedIds: [],
        itemCount: incomingItems.length || env.itemCount || 1,
        updatedAt: env.updatedAt,
      });
    } else if (key.startsWith('slot-sggs-') && incomingItems.length > 0) {
      const chNum = Number(key.replace('slot-sggs-', ''));
      const tagged = incomingItems.map((it, idx) => ({
        ...it,
        id: it.id || `${key}-migrated-${idx + 1}`,
        ...(Number.isFinite(chNum) && chNum >= 1 && chNum <= 21 && !it.chapterNum ? { chapterNum: chNum } : {}),
      }));
      const mergedItems = deduplicateSlotRawItems(8, extractRawItemsFromJson(existing.rawJson), tagged);
      slotsMap.set(8, {
        ...existing,
        rawJson: JSON.stringify(mergedItems, null, 2),
        itemCount: mergedItems.length,
      });
    } else if (!existing.rawJson && env.rawJson) {
      slotsMap.set(slotNum, {
        ...existing,
        rawJson: env.rawJson,
        itemCount: incomingItems.length || env.itemCount || 1,
      });
    }
  }

  const exportedSlots: Record<string, SlotStorageRecord> = {};
  for (const slotMeta of SAHEB_59_SLOTS) {
    const rec = slotsMap.get(slotMeta.slotNumber);
    if (!rec) continue;
    const hasData =
      Boolean(rec.rawJson && rec.rawJson.trim()) ||
      Object.keys(rec.overrides || {}).length > 0 ||
      (rec.deletedIds && rec.deletedIds.length > 0) ||
      (rec.deletedKeys && rec.deletedKeys.length > 0);
    if (!hasData) continue;

    let cleanRaw = rec.rawJson || '';
    if (cleanRaw.trim()) {
      const items = extractRawItemsFromJson(cleanRaw);
      if (items.length > 0) {
        const deduped = deduplicateSlotRawItems(slotMeta.slotNumber, [], items);
        cleanRaw = JSON.stringify(deduped, null, 2);
      }
      if (slotMeta.slotNumber === 1) {
        const mig = migrateNitnemSlotRawJson(cleanRaw);
        if (mig.migrated) cleanRaw = mig.rawJson;
      }
    }

    const combinedDeleted = Array.from(
      new Set([...(rec.deletedIds || []), ...(rec.deletedKeys || [])])
    );

    exportedSlots[slotMeta.slotId] = {
      slotNumber: slotMeta.slotNumber,
      slotId: slotMeta.slotId,
      rawJson: cleanRaw,
      overrides: rec.overrides || {},
      deletedIds: combinedDeleted,
      deletedKeys: combinedDeleted,
      itemCount: cleanRaw.trim() ? extractRawItemsFromJson(cleanRaw).length || rec.itemCount || 1 : 0,
      updatedAt: rec.updatedAt || Date.now(),
    };
  }

  const slot1Export = exportedSlots['slot-1-nitnem'];
  const nitnemChapters = slot1Export?.rawJson ? extractRawItemsFromJson(slot1Export.rawJson) : [];

  // Uploaded images from IndexedDB & localStorage
  const idbPortrait = await readDarshanPortraitFromIdb();
  const memPortrait = getCustomDarshanState();
  const darshanPortrait =
    idbPortrait?.imageData
      ? idbPortrait
      : memPortrait?.imageData
      ? memPortrait
      : null;

  const localGallery = await readAllGalleryImagesFromStorage();
  const bundledGallery = Array.isArray(bundledSahebWorldBackup.images?.divyaGallery)
    ? (bundledSahebWorldBackup.images.divyaGallery as GalleryBackupItem[])
    : [];
  const divyaGallery = deduplicateGalleryItems([...localGallery, ...bundledGallery]);
  const customWallpaperPhoto =
    typeof window !== 'undefined' ? localStorage.getItem(WALLPAPER_PHOTO_LS_KEY) : null;
  const freshSacredMedia = await refreshLiveSacredMediaFromFirestore().catch(() => getSacredMediaCache());
  const sacredMediaImages = freshSacredMedia.filter((item) => item.mediaType === 'image');

  // Collect all other localStorage entries cleanly
  const localStorageSnapshot: Record<string, string> = {};
  if (typeof window !== 'undefined') {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      if (REDUNDANT_LS_EXACT_KEYS.has(key) || key.startsWith(SAHEB_LEGACY_SLOT_PREFIX)) {
        continue;
      }
      const val = window.localStorage.getItem(key);
      if (val !== null) {
        localStorageSnapshot[key] = val;
      }
    }
  }

  const payload: SahebWorldFullBackupPayload = {
    app: 'Saheb World',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    totalCanonicalSlots: SAHEB_59_SLOTS.length,
    slots: exportedSlots,
    nitnem: {
      slotId: 'slot-1-nitnem',
      rawJson: slot1Export?.rawJson || '',
      overrides: slot1Export?.overrides || {},
      deletedIds: slot1Export?.deletedIds || [],
      deletedKeys: slot1Export?.deletedKeys || slot1Export?.deletedIds || [],
      chapters: nitnemChapters,
      lastRead:
        typeof window !== 'undefined' ? localStorage.getItem(LAST_READ_NITNEM_LS_KEY) : null,
    },
    images: {
      darshanPortrait,
      divyaGallery,
      customWallpaperPhoto,
      sacredMediaImages,
    },
    localStorage: localStorageSnapshot,
  };

  const imagesCount =
    divyaGallery.length +
    (darshanPortrait?.imageData ? 1 : 0) +
    (customWallpaperPhoto ? 1 : 0) +
    sacredMediaImages.length;

  return {
    payload,
    stats: {
      slotsCount: Object.keys(exportedSlots).length,
      nitnemChaptersCount: nitnemChapters.length,
      imagesCount,
      localStorageKeysCount: Object.keys(localStorageSnapshot).length,
    },
  };
}

export async function downloadFullSahebWorldBackup(): Promise<BackupStatsSummary> {
  const { payload, stats } = await buildFullSahebWorldBackup();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'saheb-world-backup.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return stats;
}

function mergeArrayLocalStorageValue(key: string, incomingRaw: string): string {
  try {
    const incomingArr = JSON.parse(incomingRaw);
    if (!Array.isArray(incomingArr)) return incomingRaw;
    const existingRaw = localStorage.getItem(key);
    const existingArr = existingRaw ? JSON.parse(existingRaw) : [];
    if (!Array.isArray(existingArr)) return JSON.stringify(incomingArr);

    const seen = new Set<string>();
    const merged: unknown[] = [];

    const addItem = (entry: unknown) => {
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const obj = entry as Record<string, unknown>;
        const id = typeof obj.id === 'string' && obj.id.trim() ? `id:${obj.id.trim()}` : `obj:${JSON.stringify(obj)}`;
        if (seen.has(id)) return;
        seen.add(id);
        merged.push(obj);
      } else {
        const keyStr = `prim:${String(entry)}`;
        if (seen.has(keyStr)) return;
        seen.add(keyStr);
        merged.push(entry);
      }
    };

    // Prefer incoming backup entries on ID collision, then keep unique existing entries
    for (const item of incomingArr) addItem(item);
    for (const item of existingArr) addItem(item);
    return JSON.stringify(merged);
  } catch {
    return incomingRaw;
  }
}

const COMMENTARY_FIELD_KEYS = new Set([
 'bhavarth',
 'meaning',
 'translation',
 'commentary',
 'explanation',
 'context',
 'summary',
 'lifeMessage',
 'chintan',
 'acharana',
 'acharan',
 'samarpan',
 'steek',
 'shabdarth',
 'subtitle',
 'note',
 'katha',
 'balSankalp',
 'question',
 'options',
 'sahebVaniArth',
 'hindiMeaning',
 'meaningHi',
 'bhavarthHi',
 'bhavarthPb',
 'bhavarthEn',
 'bhavarth_hi',
 'bhavarth_pb',
 'bhavarth_en',
 'englishTranslation',
 'translationEn',
 'practicalSadhanaHi',
 'practicalSadhanaPb',
 'practicalSadhanaEn',
 'step1ArthHi',
 'step1ArthPb',
 'step1ArthEn',
 'step1PathVidhiHi',
 'step2SandarbhHi',
 'step2SandarbhPb',
 'step2SandarbhEn',
 'step4BhavarthHi',
 'step4PrernaHi',
 'step4ManthanHi',
 'step6RahasyaHi',
 'step6NishkarshHi',
 'step7ShikshaHi',
 'step8Samanantar',
 'step9ChintanHi',
 'step10DhyanHi',
 'step11AashirvadHi',
 'step11SankalpHi',
]);

const VERBATIM_LOCALIZED_KEY_ONLY_FIELDS = new Set([
 'lines',
 'title',
 'chapterTitle',
 'moolVani',
 'moolDevanagari',
 'moolGurmukhi',
 'body',
]);

const METADATA_ENVELOPE_KEYS = new Set([
 'app',
 'appName',
 'domain',
 'origin',
 'version',
 'schemaVersion',
 'exportedAt',
 'timestamp',
 'totalCanonicalSlots',
 'source',
 'createdAt',
 'updatedAt',
 'description',
 'notes',
]);

const CONTAINER_ENVELOPE_KEYS = new Set([
 'slots',
 'records',
 'vaniRecords',
 'customVani',
 'data',
 'deletedKeys',
 'deletedIds',
 'nitnem',
 'images',
 'localStorage',
 'bookmarks',
 'diary',
 'malaCount',
 'lastRead',
 'settings',
 'items',
 'chapters',
 'sections',
]);

function stripBomAndTrim(raw: string): string {
  return String(raw ?? '')
    .replace(/^\uFEFF+/, '')
    .replace(/[\u200B-\u200D\uFEFF]+$/g, '')
    .trim();
}

function detectCommentaryLang(text: string, hint?: 'hi' | 'pb' | 'en'): 'hi' | 'pb' | 'en' {
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pb';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (hint) return hint;
  if (/[a-zA-Z]/.test(text)) return 'en';
  return 'hi';
}

function normalizeCommentaryValue(val: unknown, langHint?: 'hi' | 'pb' | 'en'): unknown {
  if (typeof val === 'string') {
    const lang = detectCommentaryLang(val, langHint);
    return purifyCommentaryText(val, lang);
  }
  if (Array.isArray(val)) {
    return val.map((el) => normalizeCommentaryValue(el, langHint));
  }
  if (val && typeof val === 'object') {
    const src = val as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(src)) {
      const subHint: 'hi' | 'pb' | 'en' | undefined =
        k === 'hi' || k === 'hindi'
          ? 'hi'
          : k === 'pb' || k === 'pa' || k === 'punjabi'
          ? 'pb'
          : k === 'en' || k === 'english'
          ? 'en'
          : langHint;
      out[k] = normalizeCommentaryValue(v, subHint);
    }
    if (out.pa !== undefined && out.pb === undefined) out.pb = out.pa;
    if (out.hindi !== undefined && out.hi === undefined) out.hi = out.hindi;
    if (out.punjabi !== undefined && out.pb === undefined) out.pb = out.punjabi;
    if (out.english !== undefined && out.en === undefined) out.en = out.english;
    return out;
  }
  return val;
}

function migrateLocalizedKeyNamesOnly(val: unknown): unknown {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return val;
  const src = val as Record<string, unknown>;
  const out: Record<string, unknown> = { ...src };
  if (out.pa !== undefined && out.pb === undefined) out.pb = out.pa;
  if (out.hindi !== undefined && out.hi === undefined) out.hi = out.hindi;
  if (out.punjabi !== undefined && out.pb === undefined) out.pb = out.punjabi;
  if (out.english !== undefined && out.en === undefined) out.en = out.english;
  return out;
}

/**
 * Migrates legacy item keys & normalizes commentary spelling (`साहेब` -> `साहेब`)
 * strictly in commentary fields, never altering verbatim Mool Vani or media URLs.
 */
function normalizeLegacyItemDuringRestore(item: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(item)) {
    if (COMMENTARY_FIELD_KEYS.has(k)) {
      const keyHint: 'hi' | 'pb' | 'en' | undefined =
        k.endsWith('Pb') || k.endsWith('_pb')
          ? 'pb'
          : k.endsWith('En') || k.endsWith('_en') || k === 'englishTranslation' || k === 'translationEn'
          ? 'en'
          : k.endsWith('Hi') || k.endsWith('_hi')
          ? 'hi'
          : undefined;
      out[k] = normalizeCommentaryValue(v, keyHint);
    } else if (VERBATIM_LOCALIZED_KEY_ONLY_FIELDS.has(k)) {
      out[k] = migrateLocalizedKeyNamesOnly(v);
    } else if (k === 'verses' && Array.isArray(v)) {
      out[k] = v.map((sub) =>
        sub && typeof sub === 'object' && !Array.isArray(sub)
          ? normalizeLegacyItemDuringRestore(sub as Record<string, unknown>)
          : sub
      );
    } else {
      out[k] = v;
    }
  }

  // Legacy key migrations (non-destructive)
  if (out.mool_vani !== undefined && out.moolVani === undefined) {
    out.moolVani = out.mool_vani;
  }
  if (out.chapterNumber === undefined && typeof out.chapterNo === 'number') {
    out.chapterNumber = out.chapterNo;
  } else if (out.chapterNumber === undefined && typeof out.chapter === 'number') {
    out.chapterNumber = out.chapter;
  }
  if (out.orderNumber === undefined) {
    const legacyOrd = out.sakhiNo ?? out.orderNo ?? out.seq;
    if (typeof legacyOrd === 'number' || (typeof legacyOrd === 'string' && /^\d+$/.test(legacyOrd))) {
      out.orderNumber = Number(legacyOrd);
    }
  }

  if (!out.bhavarth || typeof out.bhavarth !== 'object') {
    const hiSource =
      (typeof out.bhavarth === 'string' ? out.bhavarth : '') ||
      (typeof out.sahebVaniArth === 'string' ? out.sahebVaniArth : '') ||
      (typeof out.hindiMeaning === 'string' ? out.hindiMeaning : '') ||
      (typeof out.meaningHi === 'string' ? out.meaningHi : '') ||
      (typeof out.bhavarthHi === 'string' ? out.bhavarthHi : '') ||
      (typeof out.bhavarth_hi === 'string' ? out.bhavarth_hi : '');
    const pbSource =
      (typeof out.bhavarthPb === 'string' ? out.bhavarthPb : '') ||
      (typeof out.bhavarth_pb === 'string' ? out.bhavarth_pb : '');
    const enSource =
      (typeof out.bhavarthEn === 'string' ? out.bhavarthEn : '') ||
      (typeof out.bhavarth_en === 'string' ? out.bhavarth_en : '') ||
      (typeof out.englishTranslation === 'string' ? out.englishTranslation : '') ||
      (typeof out.translationEn === 'string' ? out.translationEn : '');

    if (hiSource || pbSource || enSource) {
      out.bhavarth = {
        hi: hiSource ? purifyCommentaryText(hiSource, 'hi') : '',
        pb: pbSource ? purifyCommentaryText(pbSource, 'pb') : '',
        en: enSource ? purifyCommentaryText(enSource, 'en') : '',
      };
    }
  }

  return out;
}

function resolveLegacySlotNumber(rawKey: string | number | undefined | null): number | null {
  if (rawKey === undefined || rawKey === null) return null;
  if (typeof rawKey === 'number') return resolveSlotNumber(rawKey);
  let s = String(rawKey).trim();
  if (!s) return null;
  if (s.startsWith(SAHEB_LEGACY_SLOT_PREFIX)) {
    s = s.slice(SAHEB_LEGACY_SLOT_PREFIX.length).trim();
  }
  if (s === 'slot-mool-siddhant' || s === 'mool-siddhant') return 11;
  const direct = resolveSlotNumber(s);
  if (direct) return direct;

  const slotUnderscoreMatch = s.match(/^slot[_-\s]?(\d{1,2})(?:$|[_:\-\s])/i);
  if (slotUnderscoreMatch) {
    const n = Number(slotUnderscoreMatch[1]);
    if (n >= 1 && n <= 60) return n;
  }

  const detMatch = s.match(/^(\d{1,2})_[a-z_]+_\d+_/i);
  if (detMatch) {
    const n = Number(detMatch[1]);
    if (n >= 1 && n <= 60) return n;
  }

  if (s.includes('::')) {
    const prefix = s.split('::')[0];
    const fromPrefix = resolveSlotNumber(prefix);
    if (fromPrefix) return fromPrefix;
  }

  return null;
}

function isDeterministicRecordKey(key: string): boolean {
  return /^\d{1,2}_[a-z_]+_\d+_/i.test(key.trim());
}

function looksLikeVaniOrSlotRecord(obj: Record<string, unknown>): boolean {
  return (
 'lines' in obj ||
 'moolVani' in obj ||
 'moolDevanagari' in obj ||
 'mool' in obj ||
 'mool_vani' in obj ||
 'bhavarth' in obj ||
 'sahebVaniArth' in obj ||
 'hindiMeaning' in obj ||
 'verses' in obj ||
 'doha' in obj ||
 'sakhi' in obj ||
 'shabad' in obj ||
 'title' in obj ||
 'text' in obj ||
 'content' in obj ||
 'body' in obj ||
 'bodyHi' in obj ||
 'question' in obj ||
 'rawJson' in obj ||
 'overrides' in obj ||
 'deletedIds' in obj ||
 'deletedKeys' in obj
  );
}

function inferSlotNumberFromItem(
  item: Record<string, unknown>,
  keyHint?: string,
  fallbackActiveSlotId?: AdminGranthSlotId
): number {
  const explicitSlot =
    (item.slotNumber as string | number | undefined) ??
    (item.slotId as string | number | undefined) ??
    (item.slot as string | number | undefined) ??
    (item.targetSlot as string | number | undefined) ??
    (item.granthSlot as string | number | undefined);
  const resolvedExplicit = resolveLegacySlotNumber(explicitSlot);
  if (resolvedExplicit) return resolvedExplicit;

  if (keyHint) {
    const fromKey = resolveLegacySlotNumber(keyHint);
    if (fromKey) return fromKey;
  }

  if (
    item.majorCategoryId !== undefined ||
    item.compositeKey !== undefined ||
    item.subId !== undefined ||
    Array.isArray(item.verses)
  ) {
    return 1;
  }

  if (
    (item.ang !== undefined && item.raag !== undefined) ||
    String(item.sectionId || '').startsWith('slot-sggs-')
  ) {
    return 8;
  }

  const typeHint = String(item.type ?? item.category ?? item.recordType ?? '').toLowerCase();
  if (typeHint.includes('sakhi') || typeHint.includes('doha')) return 2;
  if (typeHint.includes('bijak')) return 3;
  if (typeHint.includes('granthavali')) return 4;
  if (typeHint.includes('sagar') || typeHint.includes('dialogue')) return 5;
  if (typeHint.includes('ulat')) return 6;
  if (typeHint.includes('shabd')) return 7;
  if (typeHint.includes('rehat') || typeHint.includes('vansh')) return 58;
  if (typeHint.includes('acharya') || typeHint.includes('parampara')) return 40;
  if (typeHint.includes('quiz')) return 57;
  if (typeHint.includes('sanskar') || typeHint.includes('baal')) return 60;

  if (fallbackActiveSlotId && fallbackActiveSlotId !== 'slot-1-nitnem') {
    const fb = resolveLegacySlotNumber(fallbackActiveSlotId);
    if (fb) return fb;
  }

  if (
 'doha' in item ||
 'sakhi' in item ||
 'sakhiNumber' in item ||
 'sakhiNo' in item ||
 'sahebVaniArth' in item ||
 'lines' in item ||
 'bhavarth' in item
  ) {
    return 2;
  }

  if (fallbackActiveSlotId) {
    const fb = resolveLegacySlotNumber(fallbackActiveSlotId);
    if (fb) return fb;
  }

  return 2;
}

export async function restoreFullSahebWorldBackup(
  rawFileText: string,
  fallbackActiveSlotId?: AdminGranthSlotId
): Promise<RestoreBackupResult> {
  const emptySummary = {
    slotsRestored: 0,
    nitnemChaptersRestored: 0,
    imagesRestored: 0,
    localStorageKeysRestored: 0,
    itemsRestored: 0,
    deletedKeysRestored: 0,
  };

  const cleanedText = stripBomAndTrim(rawFileText);
  if (!cleanedText) {
    return {
      ok: false,
      errorHi: 'बैकअप फ़ाइल खाली है (0 बाइट्स)। कृपया सही .json फ़ाइल चुनें।',
      errorPb: 'ਬੈਕਅੱਪ ਫ਼ਾਈਲ ਖਾਲੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ .json ਫ਼ਾਈਲ ਚੁਣੋ।',
      errorEn: 'Selected JSON backup file is empty.',
      summary: emptySummary,
      messageHi: '',
      messagePb: '',
      messageEn: '',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedText);
    if (typeof parsed === 'string') {
      const inner = stripBomAndTrim(parsed);
      if (inner.startsWith('{') || inner.startsWith('[')) {
        parsed = JSON.parse(inner);
      }
    }
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err || 'Malformed JSON syntax');
    return {
      ok: false,
      errorHi: `JSON पार्स त्रुटि: ${reason}`,
      errorPb: `JSON ਪਾਰਸ ਗਲਤੀ: ${reason}`,
      errorEn: `JSON Parse Error: ${reason}`,
      summary: emptySummary,
      messageHi: '',
      messagePb: '',
      messageEn: '',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    const gotType = parsed === null ? 'null' : typeof parsed;
    return {
      ok: false,
      errorHi: `JSON संरचना त्रुटि: ऑब्जेक्ट या एरे अपेक्षित था (प्राप्त: ${gotType})।`,
      errorPb: `JSON ਬਣਤਰ ਗਲਤੀ: ਆਬਜੈਕਟ ਜਾਂ ਐਰੇ ਦੀ ਲੋੜ ਸੀ (ਮਿਲਿਆ: ${gotType})।`,
      errorEn: `JSON Structure Error: Expected an object or array, got ${gotType}.`,
      summary: emptySummary,
      messageHi: '',
      messagePb: '',
      messageEn: '',
    };
  }

  if (!Array.isArray(parsed) && Array.isArray((parsed as Record<string, unknown>).deletedMediaIds)) {
    mergeDeletedMediaIds((parsed as Record<string, unknown>).deletedMediaIds);
  }

  await hydrateSahebMasterStore();

  let slotsRestored = 0;
  let nitnemChaptersRestored = 0;
  let imagesRestored = 0;
  let localStorageKeysRestored = 0;
  let totalIncomingItemsCount = 0;
  let totalDeletedKeysCount = 0;
  let recognizedBackupStructure = false;

  // ---------------------------------------------------------------------------
  // 1. Collect & Deduplicate Slots (v2, v1, legacy multi-slot, records, vaniRecords, customVani, data, KV maps)
  // ---------------------------------------------------------------------------
  const incomingBySlotNum = new Map<
    number,
    {
      rawItems: Record<string, unknown>[];
      rawJsonFallback: string;
      overrides: Record<string, Record<string, unknown>>;
      deletedIds: string[];
      updatedAt: number;
    }
  >();
  const orphanDeletedKeys: string[] = [];

  const ensureSlotBucket = (slotNum: number) => {
    let bucket = incomingBySlotNum.get(slotNum);
    if (!bucket) {
      bucket = {
        rawItems: [],
        rawJsonFallback: '',
        overrides: {},
        deletedIds: [],
        updatedAt: Date.now(),
      };
      incomingBySlotNum.set(slotNum, bucket);
    }
    return bucket;
  };

  const isSyntheticLegacySlotPlaceholder = (slotNum: number, it: Record<string, unknown>): boolean => {
    const title = extractItemTitleText(it);
    const firstLine = extractItemFirstLine(it);
    return (
      (slotNum === 40 && title === 'आचार्य परंपरा इतिहास (पावन वंशावली) — पावन प्रविष्टि') ||
      (slotNum === 58 && title === 'वंश बयालीस की पावन महिमा — पावन प्रविष्टि')
    ) && firstLine === 'सतगुरु कबीर साहेब ने सत्यनाम के सारशब्द द्वारा जीव का मार्गदर्शन किया।';
  };

  const pushNormalizedItems = (
    bucket: ReturnType<typeof ensureSlotBucket>,
    slotNum: number,
    items: Record<string, unknown>[]
  ) => {
    for (const rawIt of items) {
      if (!rawIt || typeof rawIt !== 'object' || isSyntheticLegacySlotPlaceholder(slotNum, rawIt)) {
        continue;
      }
      const norm = normalizeLegacyItemDuringRestore(rawIt);
      bucket.rawItems.push(norm);
      totalIncomingItemsCount++;
    }
  };

  const ingestSlotEntry = (slotKey: string, val: unknown) => {
    const slotNum = resolveLegacySlotNumber(slotKey);
    if (!slotNum) return;
    const bucket = ensureSlotBucket(slotNum);

    if (typeof val === 'string') {
      const clean = sanitizeRawPayloadTags(stripBomAndTrim(val));
      const parsedStrItems = extractRawItemsFromJson(clean);
      const items = parsedStrItems.filter((it) => !isSyntheticLegacySlotPlaceholder(slotNum, it));
      if (slotKey.startsWith('slot-sggs-')) {
        const chNum = Number(slotKey.replace('slot-sggs-', ''));
        const tagged = items.map((it, idx) => ({
          ...it,
          id: it.id || `${slotKey}-restored-${idx + 1}`,
          ...(Number.isFinite(chNum) && chNum >= 1 && chNum <= 21 && !it.chapterNum ? { chapterNum: chNum } : {}),
        }));
        pushNormalizedItems(bucket, slotNum, tagged);
      } else if (items.length > 0) {
        pushNormalizedItems(bucket, slotNum, items);
      } else if (clean.trim() && parsedStrItems.length === 0) {
        bucket.rawJsonFallback = clean;
      }
      return;
    }

    if (Array.isArray(val)) {
      const items = val.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      pushNormalizedItems(bucket, slotNum, items);
      return;
    }

    if (val && typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      if (typeof obj.rawJson === 'string' && obj.rawJson.trim()) {
        const clean = sanitizeRawPayloadTags(stripBomAndTrim(obj.rawJson));
        const rawParsed = extractRawItemsFromJson(clean);
        const items = rawParsed.filter((it) => !isSyntheticLegacySlotPlaceholder(slotNum, it));
        if (slotKey.startsWith('slot-sggs-')) {
          const chNum = Number(slotKey.replace('slot-sggs-', ''));
          const tagged = items.map((it, idx) => ({
            ...it,
            id: it.id || `${slotKey}-restored-${idx + 1}`,
            ...(Number.isFinite(chNum) && chNum >= 1 && chNum <= 21 && !it.chapterNum ? { chapterNum: chNum } : {}),
          }));
          pushNormalizedItems(bucket, slotNum, tagged);
        } else if (items.length > 0) {
          pushNormalizedItems(bucket, slotNum, items);
        } else if (rawParsed.length === 0) {
          bucket.rawJsonFallback = clean;
        }
      } else {
        const directItems = extractRawItemsFromJson(JSON.stringify(obj)).filter(
          (it) => !isSyntheticLegacySlotPlaceholder(slotNum, it)
        );
        if (directItems.length > 0 && !('slotNumber' in obj) && !('overrides' in obj) && !('deletedIds' in obj) && !('deletedKeys' in obj)) {
          pushNormalizedItems(bucket, slotNum, directItems);
        }
      }
      if (obj.overrides && typeof obj.overrides === 'object' && !Array.isArray(obj.overrides)) {
        for (const [ovKey, ovVal] of Object.entries(obj.overrides as Record<string, Record<string, unknown>>)) {
          if (ovVal && typeof ovVal === 'object') {
            bucket.overrides[ovKey] = normalizeLegacyItemDuringRestore(ovVal);
          }
        }
      }
      if (Array.isArray(obj.deletedIds)) {
        const dels = obj.deletedIds.map(String).filter(Boolean);
        bucket.deletedIds.push(...dels);
        totalDeletedKeysCount += dels.length;
      }
      if (Array.isArray(obj.deletedKeys)) {
        const dels = obj.deletedKeys.map(String).filter(Boolean);
        bucket.deletedIds.push(...dels);
        totalDeletedKeysCount += dels.length;
      }
      if (typeof obj.updatedAt === 'number' && obj.updatedAt > 0) {
        bucket.updatedAt = Math.max(bucket.updatedAt, obj.updatedAt);
      }
    }
  };

  const applyDeletedKeysInput = (deletedInput: unknown) => {
    if (Array.isArray(deletedInput)) {
      recognizedBackupStructure = true;
      for (const rawDk of deletedInput) {
        const dk = String(rawDk ?? '').trim();
        if (!dk) continue;
        totalDeletedKeysCount++;
        const resolved = resolveLegacySlotNumber(dk);
        if (resolved) {
          ensureSlotBucket(resolved).deletedIds.push(dk);
          continue;
        }
        if (/^(?:prabhat|sandhya|gayatri|poonam|chalisa|barahmasi|teesa)::/i.test(dk) || /^(?:nitnem|prabhat|sandhya|gayatri|poonam|chalisa|barahmasi|teesa)-/i.test(dk)) {
          ensureSlotBucket(1).deletedIds.push(dk);
          continue;
        }
        orphanDeletedKeys.push(dk);
      }
      return;
    }

    if (deletedInput && typeof deletedInput === 'object') {
      recognizedBackupStructure = true;
      for (const [sKey, val] of Object.entries(deletedInput as Record<string, unknown>)) {
        const slotNum = resolveLegacySlotNumber(sKey);
        if (slotNum && Array.isArray(val)) {
          const dels = val.map((x) => String(x ?? '').trim()).filter(Boolean);
          ensureSlotBucket(slotNum).deletedIds.push(...dels);
          totalDeletedKeysCount += dels.length;
        } else if (Array.isArray(val)) {
          applyDeletedKeysInput(val);
        }
      }
    }
  };

  const ingestLocalStorageValue = (key: string, val: unknown) => {
    if (typeof window === 'undefined') return;
    if (key === 'sahebworld_lang' && localStorage.getItem('sahebworld_lang')) {
      return;
    }

    // If a localStorage key holds slot data, parse & ingest it into IndexedDB/memory too
    if (key === SAHEB_LOCAL_STORAGE_KEY || key === SAHEB_LEGACY_CONSOLIDATED_KEY) {
      try {
        const obj = typeof val === 'string' ? JSON.parse(stripBomAndTrim(val)) : val;
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          const recObj = obj as Record<string, unknown>;
          const innerSlots =
            recObj.slots && typeof recObj.slots === 'object' && !Array.isArray(recObj.slots)
              ? (recObj.slots as Record<string, unknown>)
              : recObj;
          for (const [sKey, sVal] of Object.entries(innerSlots)) {
            if (resolveLegacySlotNumber(sKey)) {
              ingestSlotEntry(sKey, sVal);
            }
          }
        }
      } catch {}
      return;
    }

    if (key.startsWith(SAHEB_LEGACY_SLOT_PREFIX)) {
      const suffix = key.slice(SAHEB_LEGACY_SLOT_PREFIX.length);
      if (resolveLegacySlotNumber(suffix)) {
        ingestSlotEntry(suffix, val);
      }
      return;
    }

    const strVal = typeof val === 'string' ? val : JSON.stringify(val);
    try {
      if (ARRAY_MERGE_LS_KEYS.has(key)) {
        localStorage.setItem(key, mergeArrayLocalStorageValue(key, strVal));
      } else {
        localStorage.setItem(key, strVal);
      }
      localStorageKeysRestored++;
    } catch {
      // Ignore quota errors gracefully
    }
  };

  const ingestRecordCollection = (container: unknown, keyHint?: string) => {
    if (container === null || container === undefined) return;
    if (typeof container === 'string') {
      const trimmed = stripBomAndTrim(container);
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          ingestRecordCollection(JSON.parse(trimmed), keyHint);
        } catch {}
      }
      return;
    }

    if (Array.isArray(container)) {
      recognizedBackupStructure = true;
      for (const el of container) {
        if (!el || typeof el !== 'object' || Array.isArray(el)) continue;
        const item = el as Record<string, unknown>;
        if ('slotNumber' in item && ('rawJson' in item || 'overrides' in item || 'deletedIds' in item || 'deletedKeys' in item)) {
          const sKey = String(item.slotId ?? item.slotNumber);
          ingestSlotEntry(sKey, item);
          continue;
        }
        const slotNum = inferSlotNumberFromItem(item, keyHint, fallbackActiveSlotId);
        pushNormalizedItems(ensureSlotBucket(slotNum), slotNum, [item]);
      }
      return;
    }

    if (typeof container === 'object') {
      recognizedBackupStructure = true;
      ingestKeyValueRecordMap(container as Record<string, unknown>, { skipEnvelopeKeys: false });
    }
  };

  const ingestKeyValueRecordMap = (
    mapObj: Record<string, unknown>,
    opts: { skipEnvelopeKeys: boolean }
  ) => {
    for (const [k, v] of Object.entries(mapObj)) {
      if (METADATA_ENVELOPE_KEYS.has(k)) continue;
      if (opts.skipEnvelopeKeys && CONTAINER_ENVELOPE_KEYS.has(k)) continue;

      if (k === SAHEB_LOCAL_STORAGE_KEY || k === SAHEB_LEGACY_CONSOLIDATED_KEY) {
        recognizedBackupStructure = true;
        ingestLocalStorageValue(k, v);
        continue;
      }

      if (k.startsWith(SAHEB_LEGACY_SLOT_PREFIX)) {
        recognizedBackupStructure = true;
        ingestLocalStorageValue(k, v);
        continue;
      }

      if (isDeterministicRecordKey(k) && v && typeof v === 'object' && !Array.isArray(v)) {
        recognizedBackupStructure = true;
        const slotNum = resolveLegacySlotNumber(k) || inferSlotNumberFromItem(v as Record<string, unknown>, k, fallbackActiveSlotId);
        const itemObj = { id: k, ...(v as Record<string, unknown>) };
        pushNormalizedItems(ensureSlotBucket(slotNum), slotNum, [itemObj]);
        continue;
      }

      const resolvedSlot = resolveLegacySlotNumber(k);
      if (resolvedSlot) {
        recognizedBackupStructure = true;
        ingestSlotEntry(k, v);
        continue;
      }

      if (k.startsWith('sahebworld_') || k.startsWith('saheb_')) {
        recognizedBackupStructure = true;
        ingestLocalStorageValue(k, v);
        continue;
      }

      if (Array.isArray(v)) {
        const objItems = v.filter((el): el is Record<string, unknown> => Boolean(el && typeof el === 'object' && !Array.isArray(el)));
        if (objItems.length > 0 && (objItems.some(looksLikeVaniOrSlotRecord) || !opts.skipEnvelopeKeys)) {
          recognizedBackupStructure = true;
          ingestRecordCollection(objItems, k);
        }
        continue;
      }

      if (v && typeof v === 'object') {
        const obj = v as Record<string, unknown>;
        if (looksLikeVaniOrSlotRecord(obj)) {
          recognizedBackupStructure = true;
          const slotCandidate = String(obj.slotId ?? obj.slotNumber ?? obj.slot ?? k);
          if (('rawJson' in obj || 'overrides' in obj || 'deletedIds' in obj || 'deletedKeys' in obj) && resolveLegacySlotNumber(slotCandidate)) {
            ingestSlotEntry(slotCandidate, obj);
          } else {
            const slotNum = inferSlotNumberFromItem(obj, k, fallbackActiveSlotId);
            const itemWithId = { id: obj.id || k, ...obj };
            pushNormalizedItems(ensureSlotBucket(slotNum), slotNum, [itemWithId]);
          }
        }
        continue;
      }

      if (!opts.skipEnvelopeKeys && typeof v === 'string' && v.trim()) {
        const trimmed = stripBomAndTrim(v);
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          try {
            const parsedVal = JSON.parse(trimmed);
            ingestRecordCollection(parsedVal, k);
          } catch {}
        }
      }
    }
  };

  const ingestImagesSection = async (imgsInput: unknown) => {
    if (!imgsInput || typeof imgsInput !== 'object') return;
    const imgs = imgsInput as Record<string, unknown>;

    if (imgs.darshanPortrait && typeof imgs.darshanPortrait === 'object') {
      const restored = await restoreDarshanPortraitFromBackup(imgs.darshanPortrait as DarshanPortraitState);
      if (restored) imagesRestored++;
    }

    if (Array.isArray(imgs.divyaGallery) && imgs.divyaGallery.length > 0) {
      const validGal = imgs.divyaGallery.filter(
        (g): g is GalleryBackupItem => Boolean(g && typeof g === 'object')
      );
      const count = await restoreGalleryImagesToStorage(validGal);
      imagesRestored += count;
    }

    if (typeof imgs.customWallpaperPhoto === 'string' && imgs.customWallpaperPhoto.trim()) {
      try {
        localStorage.setItem(WALLPAPER_PHOTO_LS_KEY, imgs.customWallpaperPhoto);
        imagesRestored++;
      } catch {}
    }

    if (Array.isArray(imgs.sacredMediaImages) && imgs.sacredMediaImages.length > 0) {
      const count = restoreSacredMediaCacheFromBackup(imgs.sacredMediaImages as SacredMediaItem[]);
      imagesRestored += count;
    }
  };

  const ingestEnvelopeObject = async (obj: Record<string, unknown>) => {
    // 1. Explicit `slots` (object map or array)
    if ('slots' in obj && obj.slots && typeof obj.slots === 'object') {
      recognizedBackupStructure = true;
      if (Array.isArray(obj.slots)) {
        ingestRecordCollection(obj.slots);
      } else {
        for (const [sKey, sVal] of Object.entries(obj.slots as Record<string, unknown>)) {
          ingestSlotEntry(sKey, sVal);
        }
      }
    }

    // 2. Explicit `nitnem` section (Slot #1)
    if ('nitnem' in obj && obj.nitnem && typeof obj.nitnem === 'object') {
      recognizedBackupStructure = true;
      if (Array.isArray(obj.nitnem)) {
        const chItems = obj.nitnem.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
        pushNormalizedItems(ensureSlotBucket(1), 1, chItems);
      } else {
        const nit = obj.nitnem as Record<string, unknown>;
        const bucket1 = ensureSlotBucket(1);
        if (typeof nit.rawJson === 'string' && nit.rawJson.trim()) {
          const items = extractRawItemsFromJson(sanitizeRawPayloadTags(stripBomAndTrim(nit.rawJson)));
          pushNormalizedItems(bucket1, 1, items);
        }
        if (Array.isArray(nit.chapters)) {
          const chItems = nit.chapters.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
          pushNormalizedItems(bucket1, 1, chItems);
        }
        if (nit.overrides && typeof nit.overrides === 'object' && !Array.isArray(nit.overrides)) {
          for (const [ovKey, ovVal] of Object.entries(nit.overrides as Record<string, Record<string, unknown>>)) {
            if (ovVal && typeof ovVal === 'object') {
              bucket1.overrides[ovKey] = normalizeLegacyItemDuringRestore(ovVal);
            }
          }
        }
        if (Array.isArray(nit.deletedIds)) {
          const dels = nit.deletedIds.map(String).filter(Boolean);
          bucket1.deletedIds.push(...dels);
          totalDeletedKeysCount += dels.length;
        }
        if (Array.isArray(nit.deletedKeys)) {
          const dels = nit.deletedKeys.map(String).filter(Boolean);
          bucket1.deletedIds.push(...dels);
          totalDeletedKeysCount += dels.length;
        }
        if (typeof nit.lastRead === 'string' && nit.lastRead.trim() && typeof window !== 'undefined') {
          localStorage.setItem(LAST_READ_NITNEM_LS_KEY, nit.lastRead);
          localStorageKeysRestored++;
        }
      }
    }

    // 3. `records`, `vaniRecords`, `customVani`, `items`, `chapters`, `sections`
    for (const cKey of ['records', 'vaniRecords', 'customVani'] as const) {
      if (cKey in obj) {
        recognizedBackupStructure = true;
        ingestRecordCollection(obj[cKey]);
      }
    }

    // 4. `data` (can be a nested backup envelope, a KV record map, or an array of items)
    if ('data' in obj && obj.data !== undefined && obj.data !== null) {
      recognizedBackupStructure = true;
      let dataTarget: unknown = obj.data;
      if (typeof dataTarget === 'string') {
        const inner = stripBomAndTrim(dataTarget);
        if (inner.startsWith('{') || inner.startsWith('[')) {
          try {
            dataTarget = JSON.parse(inner);
          } catch {}
        }
      }
      if (Array.isArray(dataTarget)) {
        ingestRecordCollection(dataTarget);
      } else if (dataTarget && typeof dataTarget === 'object') {
        await ingestEnvelopeObject(dataTarget as Record<string, unknown>);
      }
    }

    // 5. Top-level `deletedKeys` / `deletedIds`
    if ('deletedKeys' in obj) applyDeletedKeysInput(obj.deletedKeys);
    if ('deletedIds' in obj) applyDeletedKeysInput(obj.deletedIds);

    // 6. Legacy v1 user backup fields & `localStorage` snapshot
    if (typeof window !== 'undefined') {
      if (typeof obj.bookmarks === 'string' || Array.isArray(obj.bookmarks)) {
        recognizedBackupStructure = true;
        ingestLocalStorageValue('sahebworld_sacred_bookmarks', obj.bookmarks);
      }
      if (typeof obj.diary === 'string' || Array.isArray(obj.diary)) {
        recognizedBackupStructure = true;
        ingestLocalStorageValue('sahebworld_diary_entries', obj.diary);
      }
      if (typeof obj.malaCount === 'string' || typeof obj.malaCount === 'number') {
        recognizedBackupStructure = true;
        localStorage.setItem('sahebworld_mala_count', String(obj.malaCount));
        localStorageKeysRestored++;
      }
      if (typeof obj.lastRead === 'string') {
        recognizedBackupStructure = true;
        localStorage.setItem(LAST_READ_NITNEM_LS_KEY, obj.lastRead);
        localStorageKeysRestored++;
      }
      if (typeof obj.settings === 'string' || (obj.settings && typeof obj.settings === 'object')) {
        recognizedBackupStructure = true;
        ingestLocalStorageValue('sahebworld_settings', obj.settings);
      }
      if ('localStorage' in obj && obj.localStorage && typeof obj.localStorage === 'object' && !Array.isArray(obj.localStorage)) {
        recognizedBackupStructure = true;
        for (const [lsKey, lsVal] of Object.entries(obj.localStorage as Record<string, unknown>)) {
          if (lsVal === undefined || lsVal === null) continue;
          ingestLocalStorageValue(lsKey, lsVal);
        }
      }
    }

    // 7. `images` section
    if ('images' in obj && obj.images && typeof obj.images === 'object') {
      recognizedBackupStructure = true;
      await ingestImagesSection(obj.images);
    }

    // 8. Direct key-value map entries at root (legacy multi-slot, `sahebworld_*`, deterministic keys, etc.)
    ingestKeyValueRecordMap(obj, { skipEnvelopeKeys: true });
  };

  if (Array.isArray(parsed)) {
    recognizedBackupStructure = true;
    ingestRecordCollection(parsed);
  } else {
    const root = parsed as Record<string, unknown>;
    await ingestEnvelopeObject(root);
  }

  // Fallback for single-slot JSON payload (`{ chapters }`, `{ verses }`, `{ items }`, or single item)
  if (
    !recognizedBackupStructure &&
    incomingBySlotNum.size === 0 &&
    localStorageKeysRestored === 0 &&
    imagesRestored === 0 &&
    orphanDeletedKeys.length === 0 &&
    fallbackActiveSlotId
  ) {
    const fallbackSlotNum = resolveLegacySlotNumber(fallbackActiveSlotId);
    const rootObj = !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
    const hasContainerArr = Boolean(
      rootObj &&
        (Array.isArray(rootObj.chapters) ||
          Array.isArray(rootObj.sections) ||
          Array.isArray(rootObj.verses) ||
          Array.isArray(rootObj.items))
    );
    if (fallbackSlotNum && (hasContainerArr || (rootObj && looksLikeVaniOrSlotRecord(rootObj)))) {
      const items = extractRawItemsFromJson(cleanedText).map(normalizeLegacyItemDuringRestore);
      if (items.length > 0) {
        const res = await injectSlotJson(fallbackActiveSlotId, sanitizeRawPayloadTags(JSON.stringify(items, null, 2)));
        if (!res.ok) {
          return {
            ok: false,
            errorHi: res.errorHi || 'फ़ाइल लोड करने में त्रुटि हुई।',
            errorPb: res.errorEn || 'ਫ਼ਾਈਲ ਲੋਡ ਕਰਨ ਵਿੱਚ ਗਲਤੀ ਆਈ।',
            errorEn: res.errorEn || 'Failed to restore JSON into active slot.',
            summary: emptySummary,
            messageHi: '',
            messagePb: '',
            messageEn: '',
          };
        }
        return {
          ok: true,
          summary: {
            slotsRestored: 1,
            nitnemChaptersRestored: fallbackActiveSlotId === 'slot-1-nitnem' ? res.itemCount || 0 : 0,
            imagesRestored: 0,
            localStorageKeysRestored: 0,
            itemsRestored: res.itemCount || items.length,
            deletedKeysRestored: 0,
          },
          messageHi: `✓ डेटा सफलतापूर्वक स्लॉट में वापस आ गया (${res.itemCount || items.length} प्रविष्टियाँ)!`,
          messagePb: `✓ ਡੇਟਾ ਸਫਲਤਾਪੂਰਵਕ ਰੀਸਟੋਰ ਹੋ ਗਿਆ (${res.itemCount || items.length} ਇੰਦਰਾਜ਼)!`,
          messageEn: `✓ Data restored cleanly into active slot (${res.itemCount || items.length} entries)!`,
        };
      }
    }
  }

  // Route any un-prefixed `deletedKeys` by matching item IDs across existing/incoming slots or fallback
  if (orphanDeletedKeys.length > 0) {
    const existingAll = getAllSlotRecordsSnapshot();
    const idToSlots = new Map<string, Set<number>>();

    const indexItemsForDeleteMatching = (slotNum: number, items: Record<string, unknown>[]) => {
      for (const it of items) {
        for (const field of [it.id, it.compositeKey, it.subId]) {
          if (typeof field === 'string' && field.trim()) {
            const key = field.trim();
            if (!idToSlots.has(key)) idToSlots.set(key, new Set<number>());
            idToSlots.get(key)!.add(slotNum);
          }
        }
      }
    };

    for (const rec of existingAll) {
      if (rec.rawJson) indexItemsForDeleteMatching(rec.slotNumber, extractRawItemsFromJson(rec.rawJson));
    }
    for (const [sNum, b] of incomingBySlotNum.entries()) {
      indexItemsForDeleteMatching(sNum, b.rawItems);
    }

    const inferSlotFromDeletedKeyPrefix = (dk: string): number | null => {
      const low = dk.toLowerCase();
      if (low.startsWith('sakhi') || low.startsWith('doha')) return 2;
      if (low.startsWith('bijak')) return 3;
      if (low.startsWith('granthavali')) return 4;
      if (low.startsWith('kabir-sagar') || low.startsWith('sagar-')) return 5;
      if (low.startsWith('ulat')) return 6;
      if (low.startsWith('shabd')) return 7;
      if (low.startsWith('sggs')) return 8;
      if (low.startsWith('rehat') || low.startsWith('vansh')) return 58;
      if (low.startsWith('acharya')) return 40;
      return null;
    };

    const fallbackSlotNum = fallbackActiveSlotId ? resolveLegacySlotNumber(fallbackActiveSlotId) : null;
    for (const dk of orphanDeletedKeys) {
      const matchedSlots = idToSlots.get(dk);
      if (matchedSlots && matchedSlots.size > 0) {
        for (const sNum of matchedSlots) {
          ensureSlotBucket(sNum).deletedIds.push(dk);
        }
      } else {
        const inferred = inferSlotFromDeletedKeyPrefix(dk) ?? fallbackSlotNum;
        if (inferred) {
          ensureSlotBucket(inferred).deletedIds.push(dk);
        }
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const prevRaw = localStorage.getItem('sahebworld_deleted_keys_v1');
        const prevArr = prevRaw ? (JSON.parse(prevRaw) as unknown[]) : [];
        const mergedDel = Array.from(new Set([...(Array.isArray(prevArr) ? prevArr.map(String) : []), ...orphanDeletedKeys]));
        localStorage.setItem('sahebworld_deleted_keys_v1', JSON.stringify(mergedDel));
      } catch {}
    }
  }

  // Merge each incoming slot with any existing records cleanly (0 duplicates)
  const recordsToPersist: SlotStorageRecord[] = [];
  for (const [slotNum, bucket] of incomingBySlotNum.entries()) {
    const slotId = resolveCanonicalSlotId(slotNum) || `slot-${slotNum}`;
    const existing = getSlotRecord(slotNum);
    const existingItems = existing?.rawJson ? extractRawItemsFromJson(existing.rawJson) : [];
    const mergedItems = deduplicateSlotRawItems(slotNum, existingItems, bucket.rawItems).map(
      normalizeLegacyItemDuringRestore
    );

    const restoredItemIds = new Set(
      mergedItems.map((it) => (typeof it.id === 'string' ? it.id : '')).filter(Boolean)
    );
    const mergedOverrides: Record<string, Record<string, unknown>> = {
      ...(existing?.overrides || {}),
      ...bucket.overrides,
    };
    for (const ovId of Object.keys(mergedOverrides)) {
      restoredItemIds.add(ovId);
    }

    const bucketDeletedSet = new Set(bucket.deletedIds);
    const mergedDeletedIds = Array.from(
      new Set([...(existing?.deletedIds || []), ...(existing?.deletedKeys || []), ...bucket.deletedIds])
    ).filter((id) => bucketDeletedSet.has(id) || !restoredItemIds.has(id));

    for (const delId of mergedDeletedIds) {
      delete mergedOverrides[delId];
    }

    const filteredItems =
      mergedDeletedIds.includes(RAW_CLEARED_TOMBSTONE)
        ? []
        : mergedItems.filter((it) => {
            const id = typeof it.id === 'string' ? it.id : '';
            return !id || !bucketDeletedSet.has(id);
          });

    let finalRawJson = '';
    if (filteredItems.length > 0) {
      finalRawJson = sanitizeRawPayloadTags(JSON.stringify(filteredItems, null, 2));
      if (slotNum === 1) {
        const mig = migrateNitnemSlotRawJson(finalRawJson);
        if (mig.migrated) finalRawJson = mig.rawJson;
      }
    } else if (bucket.rawJsonFallback && !mergedDeletedIds.includes(RAW_CLEARED_TOMBSTONE)) {
      finalRawJson = sanitizeRawPayloadTags(bucket.rawJsonFallback);
    } else if (existing?.rawJson && !mergedDeletedIds.includes(RAW_CLEARED_TOMBSTONE)) {
      finalRawJson = existing.rawJson;
    }

    const hasAnything =
      Boolean(finalRawJson.trim()) ||
      Object.keys(mergedOverrides).length > 0 ||
      mergedDeletedIds.length > 0;
    if (!hasAnything) continue;

    const finalCount = finalRawJson.trim()
      ? extractRawItemsFromJson(finalRawJson).length || 1
      : 0;

    if (slotNum === 1) {
      nitnemChaptersRestored = filteredItems.length || finalCount;
    }

    recordsToPersist.push({
      slotNumber: slotNum,
      slotId,
      rawJson: finalRawJson,
      overrides: mergedOverrides,
      deletedIds: mergedDeletedIds,
      deletedKeys: mergedDeletedIds,
      itemCount: finalCount,
      updatedAt: Math.max(Date.now(), bucket.updatedAt),
    });
  }

  if (recordsToPersist.length > 0) {
    await batchRestoreSlotRecords(recordsToPersist);
    await syncAdminSlotsMemoryFromMasterStore();
    slotsRestored = recordsToPersist.length;
  }

  // ---------------------------------------------------------------------------
  // 4. Immediately notify all active UI views & listeners
  // ---------------------------------------------------------------------------
  emitSlotUpdatedEvents('all', 'hydrate');
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('sahebworld_diary_updated'));
      window.dispatchEvent(new CustomEvent('sahebworld_haziri_updated'));
      window.dispatchEvent(
        new CustomEvent('sahebworld_wallpaper_changed', {
          detail: localStorage.getItem('sahebworld_global_wallpaper') || 'default',
        })
      );
    } catch {}
  }

  const itemsRestored = totalIncomingItemsCount;
  const deletedKeysRestored = totalDeletedKeysCount;

  const messageHi = `✓ बैकअप सफलतापूर्वक लोड हो गया! (${itemsRestored} प्रविष्टियाँ, ${slotsRestored} स्लॉट्स, ${nitnemChaptersRestored} नितनेम अध्याय, ${imagesRestored} चित्र, ${localStorageKeysRestored} सेटिंग्स/डेटा${deletedKeysRestored > 0 ? `, ${deletedKeysRestored} हटाई गई कुंजियाँ` : ''})`;
  const messagePb = `✓ ਬੈਕਅੱਪ ਸਫਲਤਾਪੂਰਵਕ ਰੀਸਟੋਰ ਹੋ ਗਿਆ! (${itemsRestored} ਇੰਦਰਾਜ਼, ${slotsRestored} ਸਲੋਟ, ${nitnemChaptersRestored} ਨਿਤਨੇਮ ਅਧਿਆਏ, ${imagesRestored} ਤਸਵੀਰਾਂ, ${localStorageKeysRestored} ਸੈਟਿੰਗਾਂ${deletedKeysRestored > 0 ? `, ${deletedKeysRestored} ਹਟਾਈਆਂ ਕੁੰਜੀਆਂ` : ''})`;
  const messageEn = `✓ Backup restored cleanly! (${itemsRestored} items, ${slotsRestored} slots, ${nitnemChaptersRestored} Nitnem chapters, ${imagesRestored} images, ${localStorageKeysRestored} storage entries${deletedKeysRestored > 0 ? `, ${deletedKeysRestored} deleted keys` : ''})`;

  return {
    ok: true,
    summary: {
      slotsRestored,
      nitnemChaptersRestored,
      imagesRestored,
      localStorageKeysRestored,
      itemsRestored,
      deletedKeysRestored,
    },
    messageHi,
    messagePb,
    messageEn,
  };
}

export async function resetToBundledBackup(): Promise<RestoreBackupResult> {
  await purgeAllSlotsData();
  const res = await restoreFullSahebWorldBackup(JSON.stringify(bundledSahebWorldBackup));
  return {
    ...res,
    messageHi: `✓ स्थानीय ड्राफ्ट साफ़ कर बंडल किए गए बैकअप पर सफलतापूर्वक लौट आए! (${res.summary.slotsRestored} स्लॉट्स, ${res.summary.nitnemChaptersRestored} नितनेम अध्याय, ${res.summary.imagesRestored} चित्र)`,
    messagePb: `✓ ਸਥਾਨਕ ਡਰਾਫਟ ਸਾਫ਼ ਕਰਕੇ ਬੰਡਲ ਕੀਤੇ ਬੈਕਅੱਪ ਤੇ ਵਾਪਸ ਆ ਗਏ! (${res.summary.slotsRestored} ਸਲੋਟ, ${res.summary.nitnemChaptersRestored} ਨਿਤਨੇਮ ਅਧਿਆਏ, ${res.summary.imagesRestored} ਤਸਵੀਰਾਂ)`,
    messageEn: `✓ Local drafts cleared and reset cleanly to bundled backup! (${res.summary.slotsRestored} slots, ${res.summary.nitnemChaptersRestored} Nitnem chapters, ${res.summary.imagesRestored} images)`,
  };
}

