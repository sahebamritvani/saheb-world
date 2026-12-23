import { collection, deleteDoc, doc, getDocs, limit, onSnapshot, query, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  devanagariToGurmukhi,
  devanagariToRoman,
  gurmukhiToDevanagari,
  sanitizeEnglishSacredText,
  sanitizeSacredText,
  stripSmartPasteTags,
} from './textSanitizer';
import bundledSahebWorldBackup from '../data/saheb-world-backup.json';
import bundledAdminOverrides from '../data/admin_overrides.json';
import nitnemMasterIndexJson from '../data/nitnem_master_index.json';
import { BANDICHHOD_VANDANA_ID, BANDICHHOD_VANDANA_RECORD } from '../data/bandichhodVandana';
import {
  mapCloudinaryToLocalAsset,
  sanitizeSerializedCloudinaryStrings,
} from '../services/offlineMediaStore';

import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_SLOT_UPDATED_EVENT,
  purifyCommentaryText,
} from './sahebEvents';

export {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_SLOT_UPDATED_EVENT,
  purifyCommentaryText,
};

export const SAHEB_MASTER_DB_NAME = 'SahebWorldMasterDB';
export const SAHEB_MASTER_DB_VERSION = 1;
export const SAHEB_ADMIN_OVERRIDES_STORAGE_KEY = 'saheb_world_admin_overrides_v1';
export const SAHEB_LEGACY_SLOT_PREFIX = 'sahebworld_admin_slot_';
export const SAHEB_LEGACY_CONSOLIDATED_KEY = 'saheb_world_injected_data';
export const SAHEB_LEGACY_IDB_NAME = 'sahebworld_admin_injector_db';
export const SAHEB_LEGACY_IDB_STORE = 'slots';

const CANONICAL_NITNEM_ID_SET: Set<string> = (() => {
  const ids = new Set<string>([BANDICHHOD_VANDANA_ID]);
  const sections = (nitnemMasterIndexJson as { sections?: Array<{ chapters?: Array<{ id?: string; subChapters?: Array<{ id?: string }> }> }> })?.sections || [];
  for (const sec of sections) {
    for (const ch of sec.chapters || []) {
      if (ch.subChapters && ch.subChapters.length > 0) {
        for (const sub of ch.subChapters) {
          if (sub.id) ids.add(sub.id);
        }
      } else if (ch.id) {
        ids.add(ch.id);
      }
    }
  }
  return ids;
})();

const OBSOLETE_LEGACY_NITNEM_PREFIX_RE = /^(?:prabhat|sandhya|gayatri|poonam|poono|laghu-poono|barsait|chalisa|barahmasi|teesa|tisa)[-_]/i;

export function isObsoleteLegacyNitnemId(rawId?: string): boolean {
  const id = String(rawId || '').trim();
  if (!id || id === BANDICHHOD_VANDANA_ID || CANONICAL_NITNEM_ID_SET.has(id)) {
    return false;
  }
  return OBSOLETE_LEGACY_NITNEM_PREFIX_RE.test(id);
}

export interface CanonicalSlotRef {
  slotNumber: number;
  slotId: string;
}

/**
 * Exact 59 slots matching the Sidebar 1-to-1 (`Slot #1` to `Slot #59`).
 */
export const SAHEB_59_SLOTS: readonly CanonicalSlotRef[] = [
  { slotNumber: 1, slotId: 'slot-1-nitnem' },
  { slotNumber: 2, slotId: 'slot-2-sakhi' },
  { slotNumber: 3, slotId: 'slot-3-bijak' },
  { slotNumber: 4, slotId: 'slot-4-granthavali' },
  { slotNumber: 5, slotId: 'slot-5-kabir-sagar' },
  { slotNumber: 6, slotId: 'slot-6-ulatbaasi' },
  { slotNumber: 7, slotId: 'slot-7-shabdawali' },
  { slotNumber: 8, slotId: 'slot-8-sggs' },
  { slotNumber: 9, slotId: 'slot-9-kar-nainon' },
  { slotNumber: 10, slotId: 'slot-10-santo-shabdai' },
  { slotNumber: 11, slotId: 'slot-11-satyanaam-sutra' },
  { slotNumber: 12, slotId: 'slot-12-master-granth' },
  { slotNumber: 13, slotId: 'slot-13-daily-sakhi' },
  { slotNumber: 14, slotId: 'slot-14-divine-darshan' },
  { slotNumber: 15, slotId: 'slot-15-akhand-path' },
  { slotNumber: 16, slotId: 'slot-16-aarti-sanctuary' },
  { slotNumber: 17, slotId: 'slot-17-aatma-bhushan' },
  { slotNumber: 18, slotId: 'slot-18-hukamnama' },
  { slotNumber: 19, slotId: 'slot-19-das-sutra' },
  { slotNumber: 20, slotId: 'slot-20-dainik-chintan' },
  { slotNumber: 21, slotId: 'slot-21-damakheda-index' },
  { slotNumber: 22, slotId: 'slot-22-bhajan-repository' },
  { slotNumber: 23, slotId: 'slot-23-dhun' },
  { slotNumber: 24, slotId: 'slot-24-mantra-tracker' },
  { slotNumber: 25, slotId: 'slot-25-meditation-timer' },
  { slotNumber: 26, slotId: 'slot-26-spiritual-discipline' },
  { slotNumber: 27, slotId: 'slot-27-growth-dashboard' },
  { slotNumber: 28, slotId: 'slot-28-sadhana-goals' },
  { slotNumber: 29, slotId: 'slot-29-divine-guidance' },
  { slotNumber: 30, slotId: 'slot-30-community-board' },
  { slotNumber: 31, slotId: 'slot-31-audio-library' },
  { slotNumber: 32, slotId: 'slot-32-satsang-video' },
  { slotNumber: 33, slotId: 'slot-33-swadhyay' },
  { slotNumber: 34, slotId: 'slot-34-ulatvasi-quiz' },
  { slotNumber: 35, slotId: 'slot-35-doha-memory' },
  { slotNumber: 36, slotId: 'slot-36-chetavani-saarang' },
  { slotNumber: 37, slotId: 'slot-37-shabd-kosha' },
  { slotNumber: 38, slotId: 'slot-38-life-journey' },
  { slotNumber: 39, slotId: 'slot-39-sacred-leelas' },
  { slotNumber: 40, slotId: 'slot-40-acharya-parampara' },
  { slotNumber: 41, slotId: 'slot-41-discourse-engine' },
  { slotNumber: 42, slotId: 'slot-42-prashnottari' },
  { slotNumber: 43, slotId: 'slot-43-jantri' },
  { slotNumber: 44, slotId: 'slot-44-sacred-ashrams' },
  { slotNumber: 45, slotId: 'slot-45-universe-map' },
  { slotNumber: 46, slotId: 'slot-46-deep-search' },
  { slotNumber: 47, slotId: 'slot-47-diary' },
  { slotNumber: 48, slotId: 'slot-48-vani-card-maker' },
  { slotNumber: 49, slotId: 'slot-49-auto-correct' },
  { slotNumber: 50, slotId: 'slot-50-health-diagnostic' },
  { slotNumber: 51, slotId: 'slot-51-user-guide' },
  { slotNumber: 52, slotId: 'slot-52-about-us' },
  { slotNumber: 53, slotId: 'slot-53-disclaimer' },
  { slotNumber: 54, slotId: 'slot-54-privacy-policy' },
  { slotNumber: 55, slotId: 'slot-55-nature-wallpaper' },
  { slotNumber: 56, slotId: 'slot-56-satvik-sankalp' },
  { slotNumber: 57, slotId: 'slot-57-kabir-gyan-quiz' },
  { slotNumber: 58, slotId: 'slot-58-rehatnama' },
  { slotNumber: 59, slotId: 'slot-59-satyanaam-panacea' },
  { slotNumber: 60, slotId: 'slot-60-teerth-darshan' },
] as const;

export const SAHEB_60_SLOTS = SAHEB_59_SLOTS; // alias

const SLOT_NUMBER_TO_ID = new Map<number, string>(
  SAHEB_59_SLOTS.map((s) => [s.slotNumber, s.slotId])
);
const SLOT_ID_TO_NUMBER = new Map<string, number>(
  SAHEB_59_SLOTS.map((s) => [s.slotId, s.slotNumber])
);
// Aliases & legacy SGGS slot mapping -> canonical 60 slots
SLOT_ID_TO_NUMBER.set('slot-23-shanka-samadhan', 23);
SLOT_ID_TO_NUMBER.set('slot-58-vansh-bayalis', 58);
for (let ch = 1; ch <= 21; ch++) {
  SLOT_ID_TO_NUMBER.set(`slot-sggs-${ch}`, 8);
}

export function resolveSlotNumber(slotOrId: number | string): number | null {
  if (typeof slotOrId === 'number') {
    return Number.isInteger(slotOrId) && slotOrId >= 1 && slotOrId <= 60 ? slotOrId : null;
  }
  const str = String(slotOrId || '').trim();
  if (!str) return null;
  const direct = SLOT_ID_TO_NUMBER.get(str);
  if (direct) return direct;
  const numMatch = str.match(/^(?:slot[-_#\s]*)?(\d{1,2})\b/i);
  if (numMatch) {
    const n = Number(numMatch[1]);
    if (n >= 1 && n <= 60) return n;
  }
  return null;
}

export function resolveCanonicalSlotId(slotOrId: number | string): string | null {
  const num = resolveSlotNumber(slotOrId);
  if (!num) return null;
  return SLOT_NUMBER_TO_ID.get(num) || null;
}

export interface LocalizedTextTriple {
  hi: string;
  pb: string;
  en: string;
}

export interface LocalizedLinesTriple {
  hi: string[];
  pb: string[];
  en: string[];
}

export interface SahebSlotItem {
  id: string;
  slotNumber: number;
  slotId: string;
  order: number;
  source: 'builtin' | 'edited' | 'injected';
  title: LocalizedTextTriple;
  lines: LocalizedLinesTriple;
  bhavarth?: LocalizedTextTriple;
  shabdarth?: {
    hi: Array<{ word: string; meaning: string }>;
    pb: Array<{ word: string; meaning: string }>;
    en: Array<{ word: string; meaning: string }>;
  };
  chintan?: LocalizedTextTriple;
  acharana?: LocalizedTextTriple;
  samarpan?: LocalizedTextTriple;
  englishTranslation?: string;
  context?: LocalizedTextTriple;
  sectionId?: string;
  compositeKey?: string;
  chapterNum?: number;
  ang?: number;
  raag?: string;
  category?: string;
  realm?: string;
  type?: string;
  mediaType?: string;
  tags?: string[];
  subtitle?: LocalizedTextTriple;
  imageUrl?: string;
  raw?: Record<string, unknown>;
}

export type SlotRecordType =
  | 'rehatnama'
  | 'sakhi'
  | 'shabad'
  | 'acharya_parampara'
  | 'vani'
  | 'quiz_or_guide'
  | 'media_or_gallery'
  | 'utility_readonly';

export type SlotCategoryKey =
  | 'library'
  | 'sadhana'
  | 'knowledge'
  | 'explore'
  | 'policies'
  | 'studio';

export const SLOT_CATEGORY_SLOTS: Record<SlotCategoryKey, number[]> = {
  library: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 29, 36, 58],
  sadhana: [16, 22, 24, 25, 26, 27, 28, 31, 32, 59],
  knowledge: [23, 33, 37, 38, 39, 40, 41, 42, 57, 60],
  explore: [30, 43, 44, 45, 46, 47, 49, 50],
  policies: [51, 52, 53, 54],
  studio: [21, 34, 35, 48, 55, 56],
};

export type TemplateType =
  | 'nitnem'
  | 'sggs_shabad'
  | 'kabir_sagar_dialogue'
  | 'granth_5step'
  | 'sakhi_11step'
  | 'rehatnama'
  | 'acharya_parampara'
  | 'general_vani'
  | 'quiz'
  | 'media'
  | 'sanskar_baal'
  | 'no_paste';

export type Slot33SubMode = 'sakhi_11step' | 'quiz';

export const TEMPLATE_SLOT_GROUPS: Record<TemplateType, number[]> = {
  nitnem: [1],
  sggs_shabad: [8],
  kabir_sagar_dialogue: [5],
  granth_5step: [2, 3, 4, 6, 7, 35, 36],
  sakhi_11step: [33],
  rehatnama: [58],
  acharya_parampara: [40],
  general_vani: [9, 10, 11, 12, 14, 16, 17, 18, 19, 20, 22, 23, 29, 37, 38, 39, 44, 45, 59],
  quiz: [34, 42, 57],
  media: [21, 31, 32],
  sanskar_baal: [60],
  no_paste: [13, 15, 24, 25, 26, 27, 28, 30, 41, 43, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56],
};

export function getTemplateTypeForSlot(
  slotNumber: number,
  slot33SubMode: Slot33SubMode = 'sakhi_11step'
): TemplateType {
  if (slotNumber === 33) {
    return slot33SubMode === 'quiz' ? 'quiz' : 'sakhi_11step';
  }
  for (const [tType, slots] of Object.entries(TEMPLATE_SLOT_GROUPS) as Array<[TemplateType, number[]]>) {
    if (slots.includes(slotNumber)) return tType;
  }
  return 'general_vani';
}

export interface SlotRegistryEntry {
  slotNumber: number;
  recordType: SlotRecordType;
  templateType: TemplateType;
  category: SlotCategoryKey;
}

export const PINNED_CORE_CONFIG = {
  key: 'pinnedCore' as const,
  id: 'pinned-mool-siddhant',
  view: 'mool-siddhant' as const,
  isOutsideSlots: true,
  label: {
    hi: 'केन्द्रीय मूल सिद्धांत',
    pb: 'ਕੇਂਦਰੀ ਮੂਲ ਸਿਧਾਂਤ',
    en: 'Central Core Principle',
  },
  title: {
    hi: 'मूल सिद्धांत: एक सत्यनाम से सब सधै',
    pb: 'ਮੂਲ ਸਿਧਾਂਤ: ਇੱਕ ਸਤਯਨਾਮ ਤੋਂ ਸਭ ਸਧੈ',
    en: 'Core Principle: Master the One Satyanaam',
  },
  doha: {
    hi: 'सत्यनाम को साध ले, सब कुछ सधता जाय।\nकहैं कबीर इस मूल बिन, सारा जीवन जाय॥',
    pb: 'ਸਤਯਨਾਮ ਨੂੰ ਸਾਧ ਲੈ, ਸਭ ਕੁਝ ਸਧਦਾ ਜਾਇ।\nਕਹੈਂ ਕਬੀਰ ਇਸ ਮੂਲ ਬਿਨ, ਸਾਰਾ ਜੀਵਨ ਜਾਇ॥',
    en: 'Master the One Satyanaam, and everything in life falls into place;\nKabir says, without this One Root, the entire life goes in vain.',
  },
};

const BASE_SLOT_RECORD_TYPES: Record<SlotRecordType, number[]> = {
  rehatnama: [58],
  sakhi: [2, 13, 15, 35, 36],
  shabad: [8],
  acharya_parampara: [40],
  vani: [1, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 16, 17, 18, 19, 20, 22, 23, 29, 37, 38, 39, 44, 45, 59, 60],
  quiz_or_guide: [33, 34, 41, 42, 51, 52, 53, 54, 57],
  media_or_gallery: [21, 31, 32],
  utility_readonly: [24, 25, 26, 27, 28, 30, 43, 46, 47, 48, 49, 50, 55, 56],
};

export function getSlotCategory(slotNumber: number): SlotCategoryKey {
  for (const [cat, slots] of Object.entries(SLOT_CATEGORY_SLOTS) as Array<[SlotCategoryKey, number[]]>) {
    if (slots.includes(slotNumber)) return cat;
  }
  return 'library';
}

export function getRecordTypeForSlot(slotNumber: number): SlotRecordType {
  for (const [type, slots] of Object.entries(BASE_SLOT_RECORD_TYPES) as Array<[SlotRecordType, number[]]>) {
    if (Array.isArray(slots) && slots.includes(slotNumber)) return type;
  }
  return 'vani';
}

const SLOT_ENTRIES_MAP: Record<number, SlotRegistryEntry> = {};
for (let slotNumber = 1; slotNumber <= 60; slotNumber++) {
  SLOT_ENTRIES_MAP[slotNumber] = {
    slotNumber,
    recordType: getRecordTypeForSlot(slotNumber),
    templateType: getTemplateTypeForSlot(slotNumber),
    category: getSlotCategory(slotNumber),
  };
}

export const SLOT_REGISTRY: Record<SlotRecordType, number[]> & {
  categories: Record<SlotCategoryKey, number[]>;
  templateTypes: Record<TemplateType, number[]>;
  slots: Record<number, SlotRegistryEntry>;
  pinnedCore: typeof PINNED_CORE_CONFIG;
} = {
  ...BASE_SLOT_RECORD_TYPES,
  categories: SLOT_CATEGORY_SLOTS,
  templateTypes: TEMPLATE_SLOT_GROUPS,
  slots: SLOT_ENTRIES_MAP,
  pinnedCore: PINNED_CORE_CONFIG,
};

export function computeDeterministicKey(
  slotNumber: number,
  recordType?: SlotRecordType,
  chapterNumber?: number | null,
  itemNumber?: number | null
): string {
  const rType = recordType || getRecordTypeForSlot(slotNumber);
  const ch = Number(chapterNumber ?? 0) || 0;
  const it = Number(itemNumber ?? 0) || 1;
  return `${slotNumber}_${rType}_${ch}_${it}`;
}

export function strictNumericalCompare(a: any, b: any): number {
  const chA = Number(a.chapterNumber ?? a.chapterNum ?? a.chapter ?? 0) || 0;
  const chB = Number(b.chapterNumber ?? b.chapterNum ?? b.chapter ?? 0) || 0;
  if (chA !== chB) return chA - chB;

  const getOrd = (x: any) => {
    const val =
      x.orderNumber ??
      x.ruleNumber ??
      x.rule ??
      x.vanshNumber ??
      x.vansh ??
      x.shabadNumber ??
      x.sakhiNumber ??
      x.sakhiNo ??
      x.sectionIndex ??
      x.sectionNumber ??
      x.order ??
      x.index ??
      999999;
    const n = Number(val);
    return Number.isFinite(n) ? n : 999999;
  };

  const ordA = getOrd(a);
  const ordB = getOrd(b);
  if (ordA !== ordB) return ordA - ordB;
  return 0;
}



export function getSlotDeletedKeys(slotOrId: number | string): string[] {
  const rec = getSlotRecord(slotOrId);
  return Array.from(new Set([...(rec?.deletedKeys || []), ...(rec?.deletedIds || [])]));
}

export async function restoreDeletedKey(
  slotNumber: number,
  keyOrId: string
): Promise<{ ok: boolean; errorHi?: string }> {
  const slotNum = resolveSlotNumber(slotNumber);
  const slotId = resolveCanonicalSlotId(slotNumber);
  if (!slotNum || !slotId) return { ok: false, errorHi: 'अमान्य स्लॉट संख्या' };
  const existing = slotStoreMemory.get(slotNum);
  if (!existing) return { ok: true };

  const currentDeleted = Array.from(new Set([...(existing.deletedKeys || []), ...(existing.deletedIds || [])]));
  const nextDeleted = currentDeleted.filter((k) => k !== keyOrId);

  const nextRecord: SlotStorageRecord = {
    ...existing,
    deletedIds: nextDeleted,
    deletedKeys: nextDeleted,
    updatedAt: nextMonotonicTimestamp(existing.updatedAt),
  };
  await persistRecordEverywhere(nextRecord, 'update');
  return { ok: true };
}

export interface SlotStorageRecord {
  slotNumber: number;
  slotId: string;
  rawJson: string;
  overrides: Record<string, Record<string, unknown>>;
  deletedIds: string[];
  deletedKeys?: string[];
  itemCount: number;
  updatedAt: number;
}

export interface SlotMediaImageItem {
  id: string;
  order: number;
  mediaType: 'image';
  imageUrl: string;
  objectFit?: 'contain' | 'cover';
  title: LocalizedTextTriple;
  subtitle?: LocalizedTextTriple;
  tags?: string[];
}

export interface SahebAdminOverridesPayload {
  version: 1;
  updatedAt: number;
  slots: Record<string, Partial<SlotStorageRecord>>;
}

export const RAW_CLEARED_TOMBSTONE = '__RAW_CLEARED__';

export function isInternalDeletionTombstone(id: string): boolean {
  return id === RAW_CLEARED_TOMBSTONE || id.startsWith('__title__:');
}

export function formatDeletionTombstoneLabel(id: string): string {
  if (id.startsWith('__title__:')) {
    return id.slice('__title__:'.length);
  }
  return id;
}

function nextMonotonicTimestamp(existingUpdatedAt?: number): number {
  return Math.max(Date.now(), (existingUpdatedAt || 0) + 1);
}

const slotStoreMemory = new Map<number, SlotStorageRecord>();
const bundledBaselineSlots = new Set<number>();
const bundledOverridesMemory = new Map<number, SlotStorageRecord>();
const adminDeviceOverridesMemory = new Map<number, SlotStorageRecord>();
const builtinCatalogMemory = new Map<number, SahebSlotItem[]>();
const builtinLoadPromises = new Map<number, Promise<SahebSlotItem[]>>();

export const INDIC_DIGIT_MAP: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '੦': '0', '੧': '1', '੨': '2', '੩': '3', '੪': '4',
  '੫': '5', '੬': '6', '੭': '7', '੮': '8', '੯': '9',
};

export function toAsciiDigits(text: string): string {
  return String(text || '').replace(/[०-९੦-੯]/g, (ch) => INDIC_DIGIT_MAP[ch] ?? ch);
}

function toAsciiDigitsLocal(text: string): string {
  return toAsciiDigits(text);
}

export function getBundledBackupData() {
  return bundledSahebWorldBackup;
}

const DUMMY_SLOT1_PHRASES = [
  'पावन वचनों का अमृत सुमिरन',
  'ਪਾਵਨ ਬਚਨਾਂ ਦਾ ਅੰਮ੍ਰਿਤ ਸਿਮਰਨ',
  'sacred contemplation of satguru kabir saheb',
];

export function isDummySlot1Item(item: unknown): boolean {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  // Never discard an item that has an authentic verses array (e.g. Vandana or 67 chapters)
  if (Array.isArray(obj.verses) && obj.verses.length > 0) {
    const allVersesDummy = obj.verses.every((v) => {
      if (!v || typeof v !== 'object') return false;
      const vo = v as Record<string, unknown>;
      const vText = JSON.stringify(vo.lines || '').toLowerCase();
      return DUMMY_SLOT1_PHRASES.some((p) => vText.includes(p.toLowerCase()));
    });
    if (!allVersesDummy) return false;
  }
  const linesStr = JSON.stringify(obj.lines ?? obj.content ?? obj.body ?? obj.moolVani ?? '').toLowerCase();
  return DUMMY_SLOT1_PHRASES.some((p) => linesStr.includes(p.toLowerCase()));
}

export function stripDummySlot1Items(items: Record<string, unknown>[]): Record<string, unknown>[] {
  return items.filter((it) => !isDummySlot1Item(it));
}

function stripDummySlot1FromRawJson(rawJson?: string): { rawJson: string; removed: number; itemCount: number } {
  if (!rawJson || !rawJson.trim()) return { rawJson: '', removed: 0, itemCount: 0 };
  const items = extractRawItemsFromJson(rawJson);
  if (items.length === 0) return { rawJson, removed: 0, itemCount: 0 };
  const cleaned = stripDummySlot1Items(items);
  const removed = items.length - cleaned.length;
  if (removed === 0) return { rawJson, removed: 0, itemCount: items.length };
  return {
    rawJson: cleaned.length > 0 ? JSON.stringify(cleaned, null, 2) : '',
    removed,
    itemCount: cleaned.length,
  };
}

function sanitizeSlot1PrabhatRecord(rec: SlotStorageRecord): { rec: SlotStorageRecord; changed: boolean } {
  if (rec.slotNumber !== 1) return { rec, changed: false };
  let changed = false;

  const isProtectedBatchId = (id: string): boolean =>
    /^(prabhat|sandhya|gayatri|poono|chalisa|barahmasi|teesa)-/.test(id);

  const rawOverrides = rec.overrides || {};
  const nextOverrides: Record<string, Record<string, unknown>> = {};
  for (const [k, v] of Object.entries(rawOverrides)) {
    if (isProtectedBatchId(k) && !Array.isArray(v?.verses)) {
      changed = true;
      continue;
    }
    nextOverrides[k] = v;
  }

  const isLegacyProtectedTombstone = (t: string): boolean =>
    isProtectedBatchId(t) ||
    /^__title__:(prabhat|sandhya|gayatri|poono|chalisa|barahmasi|teesa):/.test(t);

  const rawDeletedIds = Array.isArray(rec.deletedIds) ? rec.deletedIds : [];
  const nextDeletedIds = rawDeletedIds.filter((t) => {
    if (isLegacyProtectedTombstone(t)) {
      changed = true;
      return false;
    }
    return true;
  });

  const rawDeletedKeys = Array.isArray(rec.deletedKeys) ? rec.deletedKeys : [];
  const nextDeletedKeys = rawDeletedKeys.filter((t) => {
    if (isLegacyProtectedTombstone(t)) {
      changed = true;
      return false;
    }
    return true;
  });

  if (!changed) return { rec, changed: false };
  return {
    rec: {
      ...rec,
      overrides: nextOverrides,
      deletedIds: nextDeletedIds,
      deletedKeys: nextDeletedKeys,
    },
    changed: true,
  };
}

function isLegacyPlaceholderSlotPayload(slotNum: number, rawJson?: string): boolean {
  if (!rawJson || !rawJson.trim()) return false;
  if (slotNum === 1) {
    const items = extractRawItemsFromJson(rawJson);
    if (items.length > 0 && items.every((it) => isDummySlot1Item(it))) {
      return true;
    }
  }
  if (
    slotNum === 40 &&
    rawJson.includes('आचार्य परंपरा इतिहास (पावन वंशावली) — पावन प्रविष्टि') &&
    rawJson.includes('सतगुरु कबीर साहेब ने सत्यनाम के सारशब्द द्वारा जीव का मार्गदर्शन किया।')
  ) {
    return true;
  }
  if (
    slotNum === 58 &&
    rawJson.includes('वंश बयालीस की पावन महिमा — पावन प्रविष्टि') &&
    rawJson.includes('सतगुरु कबीर साहेब ने सत्यनाम के सारशब्द द्वारा जीव का मार्गदर्शन किया।')
  ) {
    return true;
  }
  if (
    slotNum === 21 &&
    rawJson.includes('"title": "अध्याय १"') &&
    rawJson.includes('छूटे जम जंजाल')
  ) {
    return true;
  }
  if (
    slotNum === 32 &&
    rawJson.includes('पावन सत्संग वीडियो संग्रह — विशेष साधना सूत्र') &&
    rawJson.includes('श्वास-श्वास में सत्यनाम का अविरल सुमिरन करें।')
  ) {
    return true;
  }
  if (
    slotNum === 48 &&
    rawJson.includes('कुदरत वॉलपेपर जनरेटर — अद्यतन जानकारी') &&
    rawJson.includes('सत्यनाम महामंत्र के स्मरण से समस्त लोकों व तीर्थों का पुण्य प्राप्त होता है।')
  ) {
    return true;
  }
  return false;
}

// Pre-populate memory store synchronously from bundled saheb-world-backup.json as baseline
try {
  const bundledSlots = (bundledSahebWorldBackup as { slots?: Record<string, unknown> })?.slots || {};
  for (const [sKey, recRaw] of Object.entries(bundledSlots)) {
    if (!recRaw || typeof recRaw !== 'object') continue;
    const rec = recRaw as Partial<SlotStorageRecord>;
    const slotNum = resolveSlotNumber(rec.slotNumber ?? rec.slotId ?? sKey);
    if (!slotNum || slotNum === 1) continue;
    const slotId = SLOT_NUMBER_TO_ID.get(slotNum) || `slot-${slotNum}`;
    const rawJsonStr = typeof rec.rawJson === 'string' ? rec.rawJson : '';
    const updAt = typeof rec.updatedAt === 'number' ? rec.updatedAt : 1700000000000;
    if (isLegacyPlaceholderSlotPayload(slotNum, rawJsonStr)) {
      continue;
    }
    const bundledDeleted = Array.from(
      new Set([
        ...(Array.isArray(rec.deletedIds) ? rec.deletedIds.map(String) : []),
        ...(Array.isArray(rec.deletedKeys) ? rec.deletedKeys.map(String) : []),
      ])
    );
    slotStoreMemory.set(slotNum, {
      slotNumber: slotNum,
      slotId,
      rawJson: rawJsonStr,
      overrides: rec.overrides && typeof rec.overrides === 'object' ? (rec.overrides as Record<string, Record<string, unknown>>) : {},
      deletedIds: bundledDeleted,
      deletedKeys: bundledDeleted,
      itemCount: typeof rec.itemCount === 'number' ? rec.itemCount : 1,
      updatedAt: updAt,
    });
    bundledBaselineSlots.add(slotNum);
  }
} catch (e) {
  console.warn('Initial bundled backup memory load note:', e);
}

function parseAdminOverridesSource(raw: unknown): Map<number, SlotStorageRecord> {
  const result = new Map<number, SlotStorageRecord>();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;
  const root = raw as Record<string, unknown>;
  const slotsObj =
    root.slots && typeof root.slots === 'object' && !Array.isArray(root.slots)
      ? (root.slots as Record<string, unknown>)
      : root;

  for (const [k, val] of Object.entries(slotsObj)) {
    if (k === 'version' || k === 'updatedAt' || !val || typeof val !== 'object' || Array.isArray(val)) {
      continue;
    }
    const vObj = val as Partial<SlotStorageRecord>;
    const slotNum = resolveSlotNumber(vObj.slotNumber ?? vObj.slotId ?? k);
    if (!slotNum) continue;
    const slotId = SLOT_NUMBER_TO_ID.get(slotNum) || `slot-${slotNum}`;
    const deleted = Array.from(
      new Set([
        ...(Array.isArray(vObj.deletedIds) ? vObj.deletedIds.map(String) : []),
        ...(Array.isArray(vObj.deletedKeys) ? vObj.deletedKeys.map(String) : []),
      ])
    );
    const hasCleared = deleted.includes(RAW_CLEARED_TOMBSTONE);
    let rawJsonStr = hasCleared ? '' : typeof vObj.rawJson === 'string' ? vObj.rawJson : '';
    let itemCount = hasCleared
      ? 0
      : typeof vObj.itemCount === 'number'
      ? vObj.itemCount
      : rawJsonStr
      ? extractRawItemsFromJson(rawJsonStr).length
      : 0;
    if (slotNum === 1 && rawJsonStr) {
      const cleaned = stripDummySlot1FromRawJson(rawJsonStr);
      rawJsonStr = cleaned.rawJson;
      itemCount = cleaned.itemCount;
    }
    const overridesObj =
      vObj.overrides && typeof vObj.overrides === 'object' && !Array.isArray(vObj.overrides)
        ? (vObj.overrides as Record<string, Record<string, unknown>>)
        : {};
    if (!rawJsonStr && Object.keys(overridesObj).length === 0 && deleted.length === 0) {
      continue;
    }
    const baseRec: SlotStorageRecord = {
      slotNumber: slotNum,
      slotId,
      rawJson: rawJsonStr,
      overrides: overridesObj,
      deletedIds: deleted,
      deletedKeys: deleted,
      itemCount,
      updatedAt: typeof vObj.updatedAt === 'number' ? vObj.updatedAt : Date.now(),
    };
    const finalRec = slotNum === 1 ? sanitizeSlot1PrabhatRecord(baseRec).rec : baseRec;
    if (!finalRec.rawJson && Object.keys(finalRec.overrides || {}).length === 0 && (finalRec.deletedIds || []).length === 0) {
      continue;
    }
    result.set(slotNum, finalRec);
  }
  return result;
}

function applyOverrideMapOntoMemory(overrideMap: Map<number, SlotStorageRecord>): void {
  for (const [slotNum, overrideRec] of overrideMap.entries()) {
    const existing = slotStoreMemory.get(slotNum);
    if (existing) {
      const merged = mergeSlotRecordNonDestructive(existing, overrideRec, {
        incomingHasAuthoritativeDeletes: true,
      });
      slotStoreMemory.set(slotNum, merged);
    } else {
      slotStoreMemory.set(slotNum, overrideRec);
    }
    bundledBaselineSlots.delete(slotNum);
  }
}

// Merge base overrides from `src/data/admin_overrides.json` synchronously at startup
try {
  const parsedBundledOverrides = parseAdminOverridesSource(bundledAdminOverrides);
  for (const [slotNum, rec] of parsedBundledOverrides.entries()) {
    bundledOverridesMemory.set(slotNum, rec);
  }
  applyOverrideMapOntoMemory(bundledOverridesMemory);
} catch (e) {
  console.warn('Initial bundled admin_overrides.json load note:', e);
}

export function ensureSlot1BandichhodVandana(): void {
  const slotNum = 1;
  const slotId = 'slot-1-nitnem';
  const existing = slotStoreMemory.get(slotNum);
  const deletedSet = new Set([...(existing?.deletedIds || []), ...(existing?.deletedKeys || [])]);
  if (
    deletedSet.has(RAW_CLEARED_TOMBSTONE) ||
    deletedSet.has(BANDICHHOD_VANDANA_ID) ||
    deletedSet.has('__title__:बंदीछोड़ सतगुरु कबीर साहेब वंदना')
  ) {
    return;
  }

  const rawJson = existing?.rawJson || '';
  const items = extractRawItemsFromJson(rawJson);
  const foundIdx = items.findIndex((it) => {
    if (!it || typeof it !== 'object') return false;
    if (String(it.id || '').trim() === BANDICHHOD_VANDANA_ID) return true;
    const titleObj = it.title;
    const titleHi = typeof titleObj === 'string' ? titleObj : titleObj && typeof titleObj === 'object' ? String((titleObj as Record<string, unknown>).hi || '') : '';
    return titleHi.includes('बंदीछोड़ सतगुरु कबीर साहेब वंदना');
  });

  const needsVandana =
    foundIdx < 0 ||
    !Array.isArray((items[foundIdx] as Record<string, unknown>).verses) ||
    ((items[foundIdx] as Record<string, unknown>).verses as unknown[]).length < 2;

  if (needsVandana) {
    const cleaned = foundIdx >= 0 ? items.filter((_, idx) => idx !== foundIdx) : items;
    const updatedItems = deduplicateSlotRawItems(1, cleaned, [BANDICHHOD_VANDANA_RECORD], true);
    const rec: SlotStorageRecord = {
      slotNumber: slotNum,
      slotId,
      rawJson: JSON.stringify(updatedItems, null, 2),
      overrides: existing?.overrides || {},
      deletedIds: Array.from(deletedSet),
      deletedKeys: Array.from(deletedSet),
      itemCount: updatedItems.length,
      updatedAt: Math.max(existing?.updatedAt || 0, Date.now()),
    };
    slotStoreMemory.set(slotNum, rec);
    idbPutMasterRecord(rec).catch(() => {});
  }
}

ensureSlot1BandichhodVandana();

export function extractChapterAndShabadNumbers(
  item: Record<string, unknown>,
  slotNumber = 1,
  fallbackIndex = 0
): { chapterNumber: number; shabadNumber: number } {
  const toNum = (val: unknown): number | null => {
    if (typeof val === 'number' && Number.isFinite(val)) return Math.floor(val);
    if (!val) return null;
    const ascii = toAsciiDigits(String(val)).trim();
    const match = ascii.match(/\d+/);
    if (match) {
      const n = parseInt(match[0], 10);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  };

  // 1. Chapter / Ang determination
  let chapterNum =
    toNum(item.chapterNumber) ??
    toNum(item.chapterNum) ??
    toNum(item.chapter) ??
    toNum(item.ang) ??
    toNum(item.sectionNumber);

  if (chapterNum === null) {
    const idStr = toAsciiDigits(String(item.id || item.sectionId || ''));
    const chMatch = idStr.match(/(?:ch|ang|chapter|sec|section)[-_]?(\d+)/i);
    if (chMatch) {
      chapterNum = parseInt(chMatch[1], 10);
    }
  }

  if (chapterNum === null) {
    const rawTitle = item.title ?? item.name ?? item.heading ?? '';
    const titleStr = toAsciiDigits(
      typeof rawTitle === 'string'
        ? rawTitle
        : typeof rawTitle === 'object' && rawTitle
        ? String(
            (rawTitle as Record<string, unknown>).hi ??
              (rawTitle as Record<string, unknown>).pb ??
              (rawTitle as Record<string, unknown>).en ??
              ''
          )
        : ''
    );
    const titleMatch = titleStr.match(/(?:अध्याय|अंग|भाग|chapter|ch|section)\s*#?\s*(\d+)/i);
    if (titleMatch) {
      chapterNum = parseInt(titleMatch[1], 10);
    }
  }

  if (chapterNum === null || !Number.isFinite(chapterNum) || chapterNum < 0) {
    chapterNum = 1;
  }

  // 2. Shabad / Verse determination
  let shabadNum =
    toNum(item.shabadNumber) ??
    toNum(item.shabadNum) ??
    toNum(item.verseNumber) ??
    toNum(item.verseNum) ??
    toNum(item.padNumber) ??
    toNum(item.number) ??
    toNum(item.order);

  if (shabadNum === null) {
    const idStr = toAsciiDigits(String(item.id || ''));
    const shMatch = idStr.match(/(?:shabad|verse|pad|item|v)[-_]?(\d+)/i) || idStr.match(/[-_](\d+)$/);
    if (shMatch) {
      shabadNum = parseInt(shMatch[1], 10);
    }
  }

  if (shabadNum === null) {
    const rawTitle = item.title ?? item.name ?? item.heading ?? '';
    const titleStr = toAsciiDigits(
      typeof rawTitle === 'string'
        ? rawTitle
        : typeof rawTitle === 'object' && rawTitle
        ? String(
            (rawTitle as Record<string, unknown>).hi ??
              (rawTitle as Record<string, unknown>).pb ??
              (rawTitle as Record<string, unknown>).en ??
              ''
          )
        : ''
    );
    const titleMatch = titleStr.match(/(?:शब्द|पद|साखी|दोहा|verse|shabad|salok)\s*#?\s*(\d+)/i) || titleStr.match(/(\d+)/);
    if (titleMatch) {
      shabadNum = parseInt(titleMatch[1], 10);
    }
  }

  if (shabadNum === null || !Number.isFinite(shabadNum) || shabadNum <= 0) {
    shabadNum = fallbackIndex + 1;
  }

  return { chapterNumber: chapterNum, shabadNumber: shabadNum };
}

export function sortSlotShabadsNumerically(
  items: Record<string, unknown>[],
  slotNumber = 1
): Record<string, unknown>[] {
  return items
    .map((item, originalIndex) => {
      const { chapterNumber, shabadNumber } = extractChapterAndShabadNumbers(item, slotNumber, originalIndex);
      return {
        item: {
          ...item,
          chapterNumber: item.chapterNumber ?? chapterNumber,
          shabadNumber: item.shabadNumber ?? shabadNumber,
        },
        chapterNumber,
        shabadNumber,
        originalIndex,
      };
    })
    .sort((a, b) => {
      const chA = Number.isFinite(Number(a.chapterNumber)) ? Number(a.chapterNumber) : 999999;
      const chB = Number.isFinite(Number(b.chapterNumber)) ? Number(b.chapterNumber) : 999999;
      const shA = Number.isFinite(Number(a.shabadNumber)) ? Number(a.shabadNumber) : 999999;
      const shB = Number.isFinite(Number(b.shabadNumber)) ? Number(b.shabadNumber) : 999999;
      return chA - chB || shA - shB || a.originalIndex - b.originalIndex;
    })
    .map((x) => x.item);
}

export function extractItemTitleText(item: Record<string, unknown>): string {
  const raw = item.title ?? item.question ?? item.name ?? item.heading ?? '';
  if (typeof raw === 'string') return stripSmartPasteTags(raw).trim();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const o = raw as Record<string, unknown>;
    return stripSmartPasteTags(String(o.hi ?? o.hindi ?? o.pb ?? o.en ?? '')).trim();
  }
  return '';
}

export function extractItemFirstLine(item: Record<string, unknown>): string {
  if (Array.isArray(item.lines) && item.lines.length > 0) {
    return stripSmartPasteTags(String(item.lines[0] ?? '')).trim();
  }
  if (item.lines && typeof item.lines === 'object' && !Array.isArray(item.lines)) {
    const hi = (item.lines as Record<string, unknown>).hi;
    if (Array.isArray(hi) && hi.length > 0) return stripSmartPasteTags(String(hi[0] ?? '')).trim();
  }
  if (Array.isArray(item.moolDevanagari) && item.moolDevanagari.length > 0) {
    return stripSmartPasteTags(String(item.moolDevanagari[0] ?? '')).trim();
  }
  if (typeof item.content === 'string') {
    return stripSmartPasteTags(item.content.split('\n')[0]?.trim() || '');
  }
  return '';
}

export function normalizeLooseText(val: string): string {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function collectRawItemDeletionTokens(
  item: Record<string, unknown>,
  slotId?: string,
  idx?: number
): string[] {
  const tokens: string[] = [];
  const hasExplicitId = typeof item.id === 'string' && item.id.trim().length > 0;
  const hasCompositeKey = typeof item.compositeKey === 'string' && item.compositeKey.trim().length > 0;

  if (hasExplicitId) {
    tokens.push(String(item.id).trim());
  } else if (slotId && typeof idx === 'number') {
    tokens.push(`${slotId}-item-${idx + 1}`);
  }
  if (hasCompositeKey) {
    tokens.push(String(item.compositeKey).trim());
  }
  if (typeof item.subId === 'string' && item.subId.trim()) {
    tokens.push(item.subId.trim());
  }

  const normTitle = normalizeLooseText(extractItemTitleText(item));
  const secScope = typeof item.sectionId === 'string' ? item.sectionId.trim().toLowerCase() : '';
  if (normTitle) {
    if (slotId === 'slot-1-nitnem' && secScope) {
      tokens.push(`__title__:${secScope}:${normTitle}`);
    } else if (!hasExplicitId && !hasCompositeKey) {
      tokens.push(secScope ? `__title__:${secScope}:${normTitle}` : `__title__:${normTitle}`);
    }
  }
  return Array.from(new Set(tokens));
}

export function isRawItemDeleted(
  item: Record<string, unknown>,
  deletedSet: Set<string>,
  slotId?: string,
  idx?: number
): boolean {
  if (!deletedSet || deletedSet.size === 0) return false;
  if (deletedSet.has(RAW_CLEARED_TOMBSTONE)) return true;
  const tokens = collectRawItemDeletionTokens(item, slotId, idx);
  if (tokens.some((t) => deletedSet.has(t))) return true;
  const normTitle = normalizeLooseText(extractItemTitleText(item));
  if (normTitle && slotId !== 'slot-1-nitnem' && deletedSet.has(`__title__:${normTitle}`)) {
    return true;
  }
  return false;
}

export function deduplicateSlotRawItems(
  slotNumber: number,
  existingItems: Record<string, unknown>[],
  incomingItems: Record<string, unknown>[],
  preferIncoming = true
): Record<string, unknown>[] {
  const combined: Record<string, unknown>[] = [];
  const idIndexMap = new Map<string, number>();
  const shabadKeyIndexMap = new Map<string, number>();
  const semanticIndexMap = new Map<string, number>();

  const NITNEM_SCOPE_TOKENS = new Set([
    'vandana',
    'prabhat', 'prabhat-path', 'sandhya', 'sandhya-path',
    'gayatri', 'poono', 'poonam', 'poonam-mahatmya',
    'chalisa', 'barahmasi', 'teesa', 'teesa-yantra', 'other',
  ]);

  const computeKeys = (item: Record<string, unknown>, fallbackIdx: number) => {
    const idKey =
      typeof item.id === 'string' && item.id.trim() ? `id:${item.id.trim().toLowerCase()}` : '';
    const title = extractItemTitleText(item);
    let semanticKey = '';

    const { chapterNumber, shabadNumber } = extractChapterAndShabadNumbers(item, slotNumber, fallbackIdx);
    const hasExplicitNums =
      item.chapterNumber !== undefined ||
      item.chapterNum !== undefined ||
      item.shabadNumber !== undefined ||
      item.shabadNum !== undefined;
    const shabadCompositeKey =
      slotNumber === 1
        ? ''
        : hasExplicitNums || !idKey
        ? `${slotNumber}_${chapterNumber}_${shabadNumber}`
        : '';

    if (slotNumber === 1) {
      const compKey = typeof item.compositeKey === 'string' ? item.compositeKey.trim().toLowerCase() : '';
      const subId = typeof item.subId === 'string' ? item.subId.trim().toLowerCase() : '';
      const rawSec = typeof item.sectionId === 'string' ? item.sectionId.trim().toLowerCase() : '';
      const stableSec = rawSec && !NITNEM_SCOPE_TOKENS.has(rawSec) && rawSec !== String(item.majorCategoryId || '').toLowerCase() ? rawSec : '';
      const normTitle = normalizeLooseText(title);
      if (compKey) {
        semanticKey = `nitnem:${compKey}`;
      } else if (subId) {
        semanticKey = `nitnem_sub:${subId}`;
      } else if (stableSec) {
        semanticKey = `nitnem_sec:${stableSec}`;
      } else if (normTitle) {
        semanticKey = `nitnem_title:${rawSec || 'all'}:${normTitle}`;
      }
    } else if (slotNumber === 8) {
      const ch = Number(item.chapterNum || item.chapterNumber || chapterNumber);
      const ang = Number(item.ang || 0);
      const normTitle = normalizeLooseText(title);
      if (normTitle) {
        semanticKey = `sggs:${ch}:${ang}:${normTitle}`;
      }
    } else {
      const sec = typeof item.sectionId === 'string' ? item.sectionId.trim().toLowerCase() : '';
      const normTitle = normalizeLooseText(title);
      const firstLine = normalizeLooseText(extractItemFirstLine(item));
      if (normTitle && !/^खंड\s+\d+$/.test(normTitle) && !/^प्रविष्टि\s+\d+$/.test(normTitle)) {
        semanticKey = `slot${slotNumber}:${sec}:${normTitle}:${firstLine.slice(0, 60)}`;
      }
    }

    return { idKey, shabadCompositeKey, semanticKey, chapterNumber, shabadNumber };
  };

  const upsert = (rawItem: Record<string, unknown>, isIncoming: boolean, idx: number) => {
    const item = { ...rawItem };
    const { idKey, shabadCompositeKey, semanticKey, chapterNumber, shabadNumber } = computeKeys(item, idx);

    let matchIdx: number | undefined = undefined;
    if (idKey && idIndexMap.has(idKey)) {
      matchIdx = idIndexMap.get(idKey);
    } else if (shabadCompositeKey && shabadKeyIndexMap.has(shabadCompositeKey)) {
      matchIdx = shabadKeyIndexMap.get(shabadCompositeKey);
    } else if (semanticKey && semanticIndexMap.has(semanticKey)) {
      matchIdx = semanticIndexMap.get(semanticKey);
    }

    if (matchIdx !== undefined) {
      const shouldOverwrite = isIncoming ? preferIncoming : !preferIncoming;
      if (shouldOverwrite) {
        const prev = combined[matchIdx];
        combined[matchIdx] = {
          ...prev,
          ...item,
          id: item.id || prev.id,
          chapterNumber: item.chapterNumber ?? prev.chapterNumber ?? chapterNumber,
          shabadNumber: item.shabadNumber ?? prev.shabadNumber ?? shabadNumber,
        };
      }
      const updated = combined[matchIdx];
      const nextKeys = computeKeys(updated, matchIdx);
      if (nextKeys.idKey) idIndexMap.set(nextKeys.idKey, matchIdx);
      if (nextKeys.shabadCompositeKey) shabadKeyIndexMap.set(nextKeys.shabadCompositeKey, matchIdx);
      if (nextKeys.semanticKey) semanticIndexMap.set(nextKeys.semanticKey, matchIdx);
    } else {
      const nextIdx = combined.length;
      combined.push({
        ...item,
        chapterNumber: item.chapterNumber ?? chapterNumber,
        shabadNumber: item.shabadNumber ?? shabadNumber,
      });
      if (idKey) idIndexMap.set(idKey, nextIdx);
      if (shabadCompositeKey) shabadKeyIndexMap.set(shabadCompositeKey, nextIdx);
      if (semanticKey) semanticIndexMap.set(semanticKey, nextIdx);
    }
  };

  existingItems.forEach((it, i) => {
    if (it && typeof it === 'object') upsert(it, false, i);
  });
  incomingItems.forEach((it, i) => {
    if (it && typeof it === 'object') upsert(it, true, i);
  });

  return sortSlotShabadsNumerically(combined, slotNumber);
}

export function mergeSlotRecordNonDestructive(
  baseRecord: SlotStorageRecord,
  incomingRecord: Partial<SlotStorageRecord>,
  options?: { incomingHasAuthoritativeDeletes?: boolean }
): SlotStorageRecord {
  const slotNum = baseRecord.slotNumber;
  const slotId = baseRecord.slotId;
  const isBaseBaseline = bundledBaselineSlots.has(slotNum);
  const incomingHasExplicitDeletes =
    Boolean(options?.incomingHasAuthoritativeDeletes) ||
    Array.isArray(incomingRecord.deletedIds) ||
    Array.isArray(incomingRecord.deletedKeys);

  const baseDeletedList = Array.from(new Set([...(baseRecord.deletedIds || []), ...(baseRecord.deletedKeys || [])]));
  const incomingDeletedList = Array.from(
    new Set([
      ...(Array.isArray(incomingRecord.deletedIds) ? incomingRecord.deletedIds.map(String) : []),
      ...(Array.isArray(incomingRecord.deletedKeys) ? incomingRecord.deletedKeys.map(String) : []),
    ])
  );

  const baseTs = baseRecord.updatedAt || 0;
  const incomingTs = typeof incomingRecord.updatedAt === 'number' ? incomingRecord.updatedAt : 0;

  const baseHasCleared = baseDeletedList.includes(RAW_CLEARED_TOMBSTONE);
  const incomingHasCleared = incomingDeletedList.includes(RAW_CLEARED_TOMBSTONE);

  let mergedDeletedIds = Array.from(new Set([...baseDeletedList, ...incomingDeletedList]));
  if (incomingHasExplicitDeletes && incomingTs > baseTs && !incomingHasCleared && baseHasCleared) {
    // Incoming record represents a fresh inject or reset strictly newer than the cleared base
    mergedDeletedIds = incomingDeletedList;
  } else if (
    incomingHasExplicitDeletes &&
    incomingTs > baseTs &&
    incomingDeletedList.length === 0 &&
    baseDeletedList.length > 0 &&
    incomingRecord.rawJson &&
    incomingRecord.rawJson.trim()
  ) {
    // Explicit canonical reset (deletedIds intentionally reset to []) strictly newer than old deleted state
    mergedDeletedIds = [];
  } else if (baseHasCleared && !incomingHasCleared && incomingTs > baseTs && incomingRecord.rawJson && incomingRecord.rawJson.trim()) {
    mergedDeletedIds = mergedDeletedIds.filter((id) => id !== RAW_CLEARED_TOMBSTONE);
  } else if (incomingHasCleared && (isBaseBaseline || incomingTs >= baseTs)) {
    if (!mergedDeletedIds.includes(RAW_CLEARED_TOMBSTONE)) {
      mergedDeletedIds.push(RAW_CLEARED_TOMBSTONE);
    }
  }

  const deletedSet = new Set(mergedDeletedIds);
  const rawClearedActive = deletedSet.has(RAW_CLEARED_TOMBSTONE);
  const incomingIsStaleLegacy = !isBaseBaseline && !incomingHasExplicitDeletes && incomingTs > 0 && incomingTs <= baseTs;

  const rawBaseItems = baseRecord.rawJson ? extractRawItemsFromJson(baseRecord.rawJson) : [];
  const baseItemsCleaned = slotNum === 1 ? stripDummySlot1Items(rawBaseItems) : rawBaseItems;
  const baseItems = rawClearedActive
    ? []
    : baseItemsCleaned.filter((it, idx) => !isRawItemDeleted(it, deletedSet, slotId, idx));

  const incomingRaw = incomingIsStaleLegacy
    ? ''
    : typeof incomingRecord.rawJson === 'string'
    ? incomingRecord.rawJson
    : '';
  const rawIncomingItems = incomingRaw ? extractRawItemsFromJson(incomingRaw) : [];
  const incomingItemsCleaned = slotNum === 1 ? stripDummySlot1Items(rawIncomingItems) : rawIncomingItems;
  const incomingItems = rawClearedActive
    ? []
    : incomingItemsCleaned.filter((it, idx) => !isRawItemDeleted(it, deletedSet, slotId, idx));

  let finalRawJson = '';
  let finalCount = 0;

  if (rawClearedActive) {
    finalRawJson = '';
    finalCount = 0;
  } else if (slotNum === 14) {
    // Slot 14 (Divine Sacred Darshan): Admin and device edits/deletions are top-priority authoritative.
    // Never resurrect deleted images by merging old base items back.
    if (incomingItems.length > 0) {
      finalRawJson = JSON.stringify(incomingItems, null, 2);
      finalCount = incomingItems.length;
    } else if (incomingHasExplicitDeletes || incomingRecord.rawJson === '' || incomingRecord.rawJson === '[]') {
      finalRawJson = '';
      finalCount = 0;
    } else if (baseItems.length > 0) {
      finalRawJson = JSON.stringify(baseItems, null, 2);
      finalCount = baseItems.length;
    }
  } else if (
    (options?.incomingHasAuthoritativeDeletes || (incomingHasExplicitDeletes && incomingTs > baseTs)) &&
    incomingItems.length > 0
  ) {
    finalRawJson = JSON.stringify(incomingItems, null, 2);
    finalCount = incomingItems.length;
  } else if (
    (options?.incomingHasAuthoritativeDeletes || (incomingHasExplicitDeletes && incomingTs > baseTs)) &&
    incomingItems.length === 0 &&
    (incomingRecord.rawJson === '[]' || incomingRecord.rawJson === '')
  ) {
    finalRawJson = '';
    finalCount = 0;
  } else if (incomingItems.length > 0 && baseItems.length > 0) {
    const mergedItems = deduplicateSlotRawItems(slotNum, baseItems, incomingItems, true);
    finalRawJson = JSON.stringify(mergedItems, null, 2);
    finalCount = mergedItems.length;
  } else if (incomingItems.length > 0) {
    finalRawJson = JSON.stringify(incomingItems, null, 2);
    finalCount = incomingItems.length;
  } else if (baseItems.length > 0 && !incomingHasExplicitDeletes) {
    finalRawJson = JSON.stringify(baseItems, null, 2);
    finalCount = baseItems.length;
  }

  const mergedOverrides: Record<string, Record<string, unknown>> = {
    ...(baseRecord.overrides || {}),
    ...((incomingRecord.overrides as Record<string, Record<string, unknown>>) || {}),
  };
  for (const key of Object.keys(mergedOverrides)) {
    if (deletedSet.has(key)) {
      delete mergedOverrides[key];
    }
  }

  if (incomingHasExplicitDeletes || incomingTs > baseTs) {
    bundledBaselineSlots.delete(slotNum);
  }

  return {
    slotNumber: slotNum,
    slotId,
    rawJson: finalRawJson,
    overrides: mergedOverrides,
    deletedIds: mergedDeletedIds,
    deletedKeys: mergedDeletedIds,
    itemCount: finalCount,
    updatedAt: Math.max(baseTs, incomingTs || Date.now()),
  };
}

export function cleanTextValue(val: unknown): string {
  if (typeof val !== 'string') return '';
  return stripSmartPasteTags(val);
}

function toLocTriple(val: unknown, fallback = ''): LocalizedTextTriple {
  if (typeof val === 'string') {
    const hi = stripSmartPasteTags(val.trim());
    return {
      hi,
      pb: devanagariToGurmukhi(hi),
      en: hi,
    };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const o = val as Record<string, unknown>;
    const hi = stripSmartPasteTags(String(o.hi ?? o.hindi ?? o.en ?? fallback).trim());
    const pbRaw = stripSmartPasteTags(String(o.pb ?? o.pa ?? o.punjabi ?? '').trim());
    const enRaw = stripSmartPasteTags(String(o.en ?? o.english ?? '').trim());
    return {
      hi,
      pb: pbRaw || devanagariToGurmukhi(hi),
      en: enRaw || hi,
    };
  }
  const cleanFb = stripSmartPasteTags(fallback);
  return {
    hi: cleanFb,
    pb: devanagariToGurmukhi(cleanFb),
    en: cleanFb,
  };
}

/**
 * Explanation fields (Bhavarth, Chintan, Acharan, Samarpan, Shabdarth) must NEVER
 * have Hindi Devanagari prose blindly converted char-by-char into broken Gurmukhi.
 */
function toExplanationTriple(val: unknown, fallback = ''): LocalizedTextTriple {
  if (typeof val === 'string') {
    const hi = stripSmartPasteTags(val.trim());
    return {
      hi,
      pb: '',
      en: '',
    };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const o = val as Record<string, unknown>;
    const hi = stripSmartPasteTags(String(o.hi ?? o.hindi ?? o.en ?? fallback).trim());
    const pbRaw = stripSmartPasteTags(String(o.pb ?? o.pa ?? o.punjabi ?? '').trim());
    const enRaw = stripSmartPasteTags(String(o.en ?? o.english ?? '').trim());
    return {
      hi,
      pb: pbRaw,
      en: enRaw,
    };
  }
  const cleanFb = stripSmartPasteTags(fallback);
  return {
    hi: cleanFb,
    pb: '',
    en: '',
  };
}

function toStringLinesClean(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .flatMap((v) => String(v ?? '').split(/\r?\n/))
      .map((s) => stripSmartPasteTags(s).trim())
      .filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n/)
      .map((s) => stripSmartPasteTags(s).trim())
      .filter(Boolean);
  }
  return [];
}

function toLinesTriple(raw: Record<string, unknown>): LocalizedLinesTriple {
  const src = raw.lines ?? raw.original_text ?? raw.text ?? raw.verse ?? raw.vani;
  if (src && typeof src === 'object' && !Array.isArray(src)) {
    const o = src as Record<string, unknown>;
    const hi = toStringLinesClean(o.hi ?? o.hindi ?? o.devanagari ?? o.en);
    const pb = toStringLinesClean(o.pb ?? o.pa ?? o.gurmukhi ?? o.punjabi);
    const en = toStringLinesClean(o.en ?? o.english ?? o.roman);
    const finalHi = hi.length > 0 ? hi : en.length > 0 ? en : pb;
    return {
      hi: finalHi,
      pb: pb.length > 0 ? pb : finalHi.map((l) => devanagariToGurmukhi(l)),
      en: en.length > 0 ? en : finalHi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l)),
    };
  }

  let hi = toStringLinesClean(raw.moolDevanagari ?? src ?? raw.verseHi ?? raw.answerHi);
  let pb = toStringLinesClean(raw.moolGurmukhi ?? raw.pbLines ?? raw.punjabi_lines ?? raw.versePb);
  let en = toStringLinesClean(raw.moolRoman ?? raw.enLines ?? raw.english_lines ?? raw.verseEn);

  if (hi.length === 0 && pb.length > 0) {
    hi = pb.map((l) => gurmukhiToDevanagari(l));
  }
  if (pb.length === 0 && hi.length > 0) {
    pb = hi.map((l) => devanagariToGurmukhi(l));
  }
  if (en.length === 0 && hi.length > 0) {
    en = hi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));
  }
  return { hi, pb, en };
}

function extractOrderNumber(raw: Record<string, unknown>, fallbackIdx: number): number {
  const candidates = [
    raw.orderNumber,
    raw.ruleNumber,
    raw.vanshNumber,
    raw.shabadNumber,
    raw.sakhiNumber,
    raw.sectionIndex,
    raw.order,
    raw.index,
    raw.sortOrder,
    raw.chapterNumber,
    raw.ang,
    raw.number,
    raw.sequence,
  ];
  for (const c of candidates) {
    if (typeof c === 'number' && Number.isFinite(c) && c < 1_000_000_000) return c;
    if (typeof c === 'string' && c.trim()) {
      const m = toAsciiDigitsLocal(c.trim()).match(/(\d+(?:\.\d+)?)/);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n < 1_000_000_000) return n;
      }
    }
  }
  const titleObj = raw.title ?? raw.name ?? raw.heading ?? raw.question;
  const titleStr =
    typeof titleObj === 'string'
      ? titleObj
      : titleObj && typeof titleObj === 'object'
      ? String((titleObj as Record<string, unknown>).hi ?? (titleObj as Record<string, unknown>).en ?? '')
      : '';
  if (titleStr.trim()) {
    const m = toAsciiDigitsLocal(titleStr.trim()).match(/^(?:#|अध्याय|भाग|अंग|क्रम|पृष्ठ|ang|slot|chapter)?\s*(\d+(?:\.\d+)?)/i);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n < 1_000_000_000) return n;
    }
  }
  return 100000 + fallbackIdx;
}

export function normalizeRawRecordToSlotItem(
  raw: Record<string, unknown>,
  slotNumber: number,
  source: 'builtin' | 'edited' | 'injected',
  idx: number
): SahebSlotItem {
  const slotId = SLOT_NUMBER_TO_ID.get(slotNumber) || `slot-${slotNumber}`;
  const titleRaw = raw.title ?? raw.question ?? raw.name ?? raw.heading ?? `प्रविष्टि ${idx + 1}`;
  const title = toLocTriple(titleRaw, `प्रविष्टि ${idx + 1}`);
  const lines = toLinesTriple(raw);
  const bhavarthSrc = raw.bhavarth ?? raw.answer ?? raw.saralBhavarth ?? raw.subtitle ?? raw.caption ?? raw.context ?? raw.meaning ?? raw.explanation;
  const bhavarth = bhavarthSrc ? toExplanationTriple(bhavarthSrc) : undefined;
  const subtitleSrc = raw.subtitle ?? raw.caption;
  const subtitle = subtitleSrc ? toExplanationTriple(subtitleSrc) : undefined;
  const chintanSrc = raw.chintan ?? raw.contemplation ?? raw.outwardImagery;
  const chintan = chintanSrc ? toExplanationTriple(chintanSrc) : undefined;
  const acharanaSrc = raw.acharana ?? raw.practicalApplication ?? raw.practicalSadhana ?? raw.dailyDiscipline;
  const acharana = acharanaSrc ? toExplanationTriple(acharanaSrc) : undefined;
  const samarpanSrc = raw.samarpan ?? raw.samarpanPrayer ?? raw.deepInsight;
  const samarpan = samarpanSrc ? toExplanationTriple(samarpanSrc) : undefined;
  const contextSrc = raw.context ?? raw.contextNote;
  const context = contextSrc ? toExplanationTriple(contextSrc) : undefined;

  // Normalize shabdarth if present
  let shabdarth: SahebSlotItem['shabdarth'];
  const rawShab = raw.shabdarth ?? raw.wordMeanings;
  if (rawShab && typeof rawShab === 'object' && !Array.isArray(rawShab)) {
    const so = rawShab as Record<string, unknown>;
    const toList = (arr: unknown) =>
      Array.isArray(arr)
        ? arr
            .map((e) => {
              if (!e || typeof e !== 'object') return null;
              const eo = e as Record<string, unknown>;
              const word = stripSmartPasteTags(String(eo.word ?? '')).trim();
              const meaning = stripSmartPasteTags(
                typeof eo.meaning === 'string'
                  ? eo.meaning
                  : String((eo.meaning as Record<string, unknown>)?.hi ?? '')
              ).trim();
              return word && meaning ? { word, meaning } : null;
            })
            .filter((x): x is { word: string; meaning: string } => x !== null)
        : [];
    const hiList = toList(so.hi);
    const pbList = toList(so.pb);
    const enList = toList(so.en);
    if (hiList.length || pbList.length || enList.length) {
      shabdarth = { hi: hiList, pb: pbList.length ? pbList : hiList, en: enList.length ? enList : hiList };
    }
  } else if (Array.isArray(rawShab) && rawShab.length > 0) {
    const hiList: Array<{ word: string; meaning: string }> = [];
    const pbList: Array<{ word: string; meaning: string }> = [];
    const enList: Array<{ word: string; meaning: string }> = [];
    rawShab.forEach((entry) => {
      if (entry && typeof entry === 'object') {
        const eo = entry as Record<string, unknown>;
        const word = stripSmartPasteTags(String(eo.word ?? '')).trim();
        const wordPb = stripSmartPasteTags(String(eo.wordPb ?? '')).trim();
        const wordEn = stripSmartPasteTags(String(eo.wordEn ?? '')).trim();
        if (!word) return;
        const m = eo.meaning;
        const mLoc = toExplanationTriple(m);
        if (mLoc.hi || mLoc.pb || mLoc.en) {
          if (mLoc.hi) hiList.push({ word, meaning: mLoc.hi });
          if (mLoc.pb) pbList.push({ word: wordPb || word, meaning: mLoc.pb });
          if (mLoc.en) enList.push({ word: wordEn || word, meaning: mLoc.en });
        }
      }
    });
    if (hiList.length > 0 || pbList.length > 0 || enList.length > 0) {
      shabdarth = {
        hi: hiList,
        pb: pbList.length > 0 ? pbList : hiList,
        en: enList.length > 0 ? enList : hiList,
      };
    }
  }

  return {
    id: String(raw.id || `${slotId}-item-${idx + 1}`),
    slotNumber,
    slotId,
    order: extractOrderNumber(raw, idx),
    source,
    title,
    ...(subtitle?.hi || subtitle?.pb || subtitle?.en ? { subtitle } : {}),
    lines,
    ...(bhavarth?.hi ? { bhavarth } : {}),
    ...(shabdarth ? { shabdarth } : {}),
    ...(chintan?.hi ? { chintan } : {}),
    ...(acharana?.hi ? { acharana } : {}),
    ...(samarpan?.hi ? { samarpan } : {}),
    ...(typeof raw.englishTranslation === 'string' && raw.englishTranslation.trim()
      ? { englishTranslation: stripSmartPasteTags(raw.englishTranslation.trim()) }
      : {}),
    ...(context?.hi ? { context } : {}),
    ...(typeof raw.sectionId === 'string' ? { sectionId: raw.sectionId } : {}),
    ...(typeof raw.compositeKey === 'string' ? { compositeKey: raw.compositeKey } : {}),
    ...(typeof raw.chapterNum === 'number' ? { chapterNum: raw.chapterNum } : {}),
    ...(typeof raw.ang === 'number' ? { ang: raw.ang } : {}),
    ...(typeof raw.raag === 'string' ? { raag: raw.raag } : {}),
    ...(typeof raw.category === 'string' ? { category: raw.category } : {}),
    ...(typeof raw.realm === 'string' ? { realm: raw.realm } : {}),
    ...(typeof raw.type === 'string' ? { type: raw.type } : {}),
    ...(typeof raw.mediaType === 'string' ? { mediaType: raw.mediaType } : {}),
    ...(Array.isArray(raw.tags)
      ? { tags: raw.tags.map((t) => String(t).trim()).filter(Boolean) }
      : {}),
    ...((raw.id === 'satguru-ji-01' ||
      (typeof raw.imageUrl === 'string' && /Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)/i.test(raw.imageUrl)))
      ? { imageUrl: '/images/Charoyug_01.webp' }
      : typeof raw.imageUrl === 'string' && raw.imageUrl.trim()
      ? { imageUrl: mapCloudinaryToLocalAsset(raw.imageUrl.trim()) }
      : {}),
    raw,
  };
}

/**
 * Unwraps any JSON payload (array, `{ chapters }`, `{ verses }`, `{ items }`, `{ sections }`, single object)
 * into flat mutable records while ensuring stray Smart Paste tags are stripped.
 */
export function extractRawItemsFromJson(rawJson: string): Record<string, unknown>[] {
  if (!rawJson || !rawJson.trim()) return [];
  try {
    const scrubbedJson = sanitizeSerializedCloudinaryStrings(rawJson);
    let parsed: unknown = JSON.parse(scrubbedJson);
    if (typeof parsed === 'string') {
      parsed = JSON.parse(parsed);
    }
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && !Array.isArray(x)));
    }
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.chapters)) return obj.chapters.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      if (Array.isArray(obj.sections)) return obj.sections.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      if (Array.isArray(obj.verses)) return obj.verses.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      if (Array.isArray(obj.items)) return obj.items.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      return [obj];
    }
  } catch {
    return [];
  }
  return [];
}

function sanitizeJsonStringsDeep(val: unknown): unknown {
  if (typeof val === 'string') {
    return stripSmartPasteTags(val);
  }
  if (Array.isArray(val)) {
    return val.map((item) => sanitizeJsonStringsDeep(item));
  }
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      // Never alter base64 data URLs or media/video URLs
      if (k === 'imageUrl' || k === 'imageData' || k === 'mediaUrl' || k === 'videoUrl' || k === 'url') {
        out[k] = v;
      } else {
        out[k] = sanitizeJsonStringsDeep(v);
      }
    }
    return out;
  }
  return val;
}

export function sanitizeRawPayloadTags(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson);
    const cleaned = sanitizeJsonStringsDeep(parsed);
    return JSON.stringify(cleaned, null, 2);
  } catch {
    return stripSmartPasteTags(rawJson);
  }
}

// ---------------------------------------------------------------------------
// IndexedDB (`SahebWorldMasterDB`) Helpers
// ---------------------------------------------------------------------------

function openMasterDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(SAHEB_MASTER_DB_NAME, SAHEB_MASTER_DB_VERSION);
      req.onupgradeneeded = () => {
        const database = req.result;
        if (!database.objectStoreNames.contains('slots')) {
          database.createObjectStore('slots');
        }
        if (!database.objectStoreNames.contains('meta')) {
          database.createObjectStore('meta');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutMasterRecord(record: SlotStorageRecord): Promise<void> {
  const database = await openMasterDb();
  if (!database) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = database.transaction('slots', 'readwrite');
      tx.objectStore('slots').put(record, String(record.slotNumber));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
  } finally {
    database.close();
  }
}

async function idbDeleteMasterRecord(slotNumber: number): Promise<void> {
  const database = await openMasterDb();
  if (!database) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = database.transaction('slots', 'readwrite');
      tx.objectStore('slots').delete(String(slotNumber));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
  } finally {
    database.close();
  }
}

async function idbClearAllMasterRecords(): Promise<void> {
  const database = await openMasterDb();
  if (!database) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = database.transaction('slots', 'readwrite');
      tx.objectStore('slots').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
  } finally {
    database.close();
  }
}

// Legacy IDB helpers for migration & dual-write compatibility
function openLegacyAdminDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(SAHEB_LEGACY_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const database = req.result;
        if (!database.objectStoreNames.contains(SAHEB_LEGACY_IDB_STORE)) {
          database.createObjectStore(SAHEB_LEGACY_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function legacyIdbPut(slotId: string, envelope: { rawJson: string; updatedAt: number; itemCount: number }): Promise<void> {
  const database = await openLegacyAdminDb();
  if (!database) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = database.transaction(SAHEB_LEGACY_IDB_STORE, 'readwrite');
      tx.objectStore(SAHEB_LEGACY_IDB_STORE).put(envelope, slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
  } finally {
    database.close();
  }
}

async function legacyIdbDelete(slotId: string): Promise<void> {
  const database = await openLegacyAdminDb();
  if (!database) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = database.transaction(SAHEB_LEGACY_IDB_STORE, 'readwrite');
      tx.objectStore(SAHEB_LEGACY_IDB_STORE).delete(slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
  } finally {
    database.close();
  }
}

async function legacyIdbClearAll(): Promise<void> {
  const database = await openLegacyAdminDb();
  if (!database) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = database.transaction(SAHEB_LEGACY_IDB_STORE, 'readwrite');
      tx.objectStore(SAHEB_LEGACY_IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
  } finally {
    database.close();
  }
}

// ---------------------------------------------------------------------------
// `localStorage` Mirror (`saheb_world_injected_data_v1` + legacy keys)
// ---------------------------------------------------------------------------

function syncLocalStorageMirror(): void {
  if (typeof window === 'undefined') return;
  const payloadSlots: Record<string, SlotStorageRecord> = {};
  for (const [slotNumber, rec] of slotStoreMemory.entries()) {
    const hasData =
      Boolean(rec.rawJson && rec.rawJson.trim()) ||
      Object.keys(rec.overrides || {}).length > 0 ||
      (rec.deletedIds && rec.deletedIds.length > 0) ||
      (rec.deletedKeys && rec.deletedKeys.length > 0);
    if (hasData) {
      payloadSlots[String(slotNumber)] = rec;
    }
  }

  // Write unified `saheb_world_injected_data_v1` mirror
  try {
    localStorage.setItem(
      SAHEB_LOCAL_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        updatedAt: Date.now(),
        slots: payloadSlots,
      })
    );
  } catch {
    // Quota protection: omit oversized rawJson > 400KB from the consolidated JSON while preserving overrides/deletions & IndexedDB
    try {
      const compactSlots: Record<string, SlotStorageRecord> = {};
      for (const [k, rec] of Object.entries(payloadSlots)) {
        compactSlots[k] = {
          ...rec,
          rawJson: rec.rawJson.length <= 400_000 ? rec.rawJson : '',
        };
      }
      localStorage.setItem(
        SAHEB_LOCAL_STORAGE_KEY,
        JSON.stringify({ version: 1, updatedAt: Date.now(), slots: compactSlots })
      );
    } catch {}
  }

  // Keep legacy consolidated key `saheb_world_injected_data` synced for existing readers
  try {
    const legacyConsolidated: Record<string, { rawJson: string; updatedAt: number; itemCount: number }> = {};
    for (const rec of Object.values(payloadSlots)) {
      if (rec.rawJson && rec.rawJson.trim() && rec.rawJson.length <= 400_000) {
        legacyConsolidated[rec.slotId] = {
          rawJson: rec.rawJson,
          updatedAt: rec.updatedAt,
          itemCount: rec.itemCount,
        };
      }
    }
    localStorage.setItem(SAHEB_LEGACY_CONSOLIDATED_KEY, JSON.stringify(legacyConsolidated));
  } catch {}
}

function syncAdminOverridesStorage(): void {
  if (typeof window === 'undefined') return;
  const slots: Record<string, Partial<SlotStorageRecord>> = {};
  let latestUpdatedAt = 0;

  for (const [slotNumber, rec] of adminDeviceOverridesMemory.entries()) {
    const slotId = SLOT_NUMBER_TO_ID.get(slotNumber) || rec.slotId || `slot-${slotNumber}`;
    const mergedDeleted = Array.from(new Set([...(rec.deletedIds || []), ...(rec.deletedKeys || [])]));
    const hasContent =
      Boolean(rec.rawJson && rec.rawJson.trim()) ||
      Object.keys(rec.overrides || {}).length > 0 ||
      mergedDeleted.length > 0;
    if (!hasContent) continue;
    const upd = typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now();
    if (upd > latestUpdatedAt) latestUpdatedAt = upd;
    slots[slotId] = {
      slotNumber,
      slotId,
      rawJson: rec.rawJson || '',
      overrides: rec.overrides || {},
      deletedIds: mergedDeleted,
      deletedKeys: mergedDeleted,
      itemCount: typeof rec.itemCount === 'number' ? rec.itemCount : 0,
      updatedAt: upd,
    };
  }

  const payload: SahebAdminOverridesPayload = {
    version: 1,
    updatedAt: latestUpdatedAt || Date.now(),
    slots,
  };

  try {
    localStorage.setItem(SAHEB_ADMIN_OVERRIDES_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Quota protection: omit oversized rawJson > 400KB if needed while preserving overrides, image URLs & tombstones
    try {
      const compactSlots: Record<string, Partial<SlotStorageRecord>> = {};
      for (const [k, rec] of Object.entries(slots)) {
        const rawStr = typeof rec.rawJson === 'string' ? rec.rawJson : '';
        compactSlots[k] = {
          ...rec,
          rawJson: rawStr.length <= 400_000 ? rawStr : '',
        };
      }
      localStorage.setItem(
        SAHEB_ADMIN_OVERRIDES_STORAGE_KEY,
        JSON.stringify({ version: 1, updatedAt: payload.updatedAt, slots: compactSlots })
      );
    } catch {}
  }
}

function hydrateSyncFromLocalStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    // 1. Read primary v1 mirror
    const rawV1 = localStorage.getItem(SAHEB_LOCAL_STORAGE_KEY);
    if (rawV1) {
      const parsed = JSON.parse(rawV1);
      const slotsObj = parsed?.slots && typeof parsed.slots === 'object' ? parsed.slots : parsed;
      if (slotsObj && typeof slotsObj === 'object') {
        for (const [k, val] of Object.entries(slotsObj)) {
          if (!val || typeof val !== 'object') continue;
          const vObj = val as Partial<SlotStorageRecord>;
          const slotNum = resolveSlotNumber(vObj.slotNumber ?? vObj.slotId ?? k);
          if (!slotNum) continue;
          const existing = slotStoreMemory.get(slotNum);
          if (existing) {
            slotStoreMemory.set(slotNum, mergeSlotRecordNonDestructive(existing, vObj));
          } else {
            const slotId = SLOT_NUMBER_TO_ID.get(slotNum)!;
            const lsDeleted = Array.from(
              new Set([
                ...(Array.isArray(vObj.deletedIds) ? vObj.deletedIds.map(String) : []),
                ...(Array.isArray(vObj.deletedKeys) ? vObj.deletedKeys.map(String) : []),
              ])
            );
            slotStoreMemory.set(slotNum, {
              slotNumber: slotNum,
              slotId,
              rawJson: lsDeleted.includes(RAW_CLEARED_TOMBSTONE)
                ? ''
                : typeof vObj.rawJson === 'string'
                ? vObj.rawJson
                : '',
              overrides: vObj.overrides && typeof vObj.overrides === 'object' ? vObj.overrides : {},
              deletedIds: lsDeleted,
              deletedKeys: lsDeleted,
              itemCount: lsDeleted.includes(RAW_CLEARED_TOMBSTONE)
                ? 0
                : typeof vObj.itemCount === 'number'
                ? vObj.itemCount
                : 0,
              updatedAt: typeof vObj.updatedAt === 'number' ? vObj.updatedAt : Date.now(),
            });
            bundledBaselineSlots.delete(slotNum);
          }
        }
      }
    }

    // 2. Merge any per-slot legacy `sahebworld_admin_slot_*` keys (including `slot-sggs-1..21` -> Slot #8)
    const legacySggsMerged: Record<string, unknown>[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(SAHEB_LEGACY_SLOT_PREFIX)) continue;
      const rawSlotId = key.slice(SAHEB_LEGACY_SLOT_PREFIX.length);
      const rawVal = localStorage.getItem(key);
      if (!rawVal) continue;
      try {
        const env = JSON.parse(rawVal);
        const rawJson = typeof env?.rawJson === 'string' ? env.rawJson : rawVal;
        const updatedAt = typeof env?.updatedAt === 'number' ? env.updatedAt : Date.now();
        if (rawSlotId.startsWith('slot-sggs-')) {
          const chNum = Number(rawSlotId.replace('slot-sggs-', ''));
          const items = extractRawItemsFromJson(rawJson).map((it, idx) => ({
            ...it,
            id: it.id || `${rawSlotId}-migrated-${idx + 1}`,
            ...(Number.isFinite(chNum) && chNum >= 1 && chNum <= 21 && !it.chapterNum ? { chapterNum: chNum } : {}),
          }));
          legacySggsMerged.push(...items);
          continue;
        }
        const slotNum = resolveSlotNumber(rawSlotId);
        if (!slotNum) continue;
        const existing = slotStoreMemory.get(slotNum);
        if (existing) {
          slotStoreMemory.set(
            slotNum,
            mergeSlotRecordNonDestructive(existing, {
              rawJson,
              updatedAt,
              itemCount: typeof env?.itemCount === 'number' ? env.itemCount : extractRawItemsFromJson(rawJson).length,
            })
          );
        } else {
          const slotId = SLOT_NUMBER_TO_ID.get(slotNum)!;
          slotStoreMemory.set(slotNum, {
            slotNumber: slotNum,
            slotId,
            rawJson,
            overrides: {},
            deletedIds: [],
            itemCount: typeof env?.itemCount === 'number' ? env.itemCount : extractRawItemsFromJson(rawJson).length,
            updatedAt,
          });
        }
      } catch {}
    }

    if (legacySggsMerged.length > 0) {
      mergeLegacySggsIntoSlot8(legacySggsMerged);
    }

    // 3. Read `saheb_world_admin_overrides_v1` & merge device overrides cleanly ON TOP OF bundled `admin_overrides.json` + backup
    const rawAdminOverrides = localStorage.getItem(SAHEB_ADMIN_OVERRIDES_STORAGE_KEY);
    if (rawAdminOverrides) {
      try {
        const parsedOverridesObj = JSON.parse(rawAdminOverrides);
        const parsedDeviceMap = parseAdminOverridesSource(parsedOverridesObj);
        for (const [slotNum, devRec] of parsedDeviceMap.entries()) {
          adminDeviceOverridesMemory.set(slotNum, devRec);
        }
        applyOverrideMapOntoMemory(adminDeviceOverridesMemory);
      } catch {}
    } else if (bundledOverridesMemory.size > 0) {
      // Re-apply bundled overrides on top of legacy backup cache if device override store hasn't been created yet
      for (const [slotNum, bRec] of bundledOverridesMemory.entries()) {
        const existing = slotStoreMemory.get(slotNum);
        if (!existing || (bRec.updatedAt || 0) >= (existing.updatedAt || 0)) {
          slotStoreMemory.set(
            slotNum,
            existing
              ? mergeSlotRecordNonDestructive(existing, bRec, { incomingHasAuthoritativeDeletes: true })
              : bRec
          );
          bundledBaselineSlots.delete(slotNum);
        }
      }
    }

    // Boot sanitization: purge any cached dummy, obsolete legacy pre-clean Nitnem entries, or flat prabhat-* summary shortcuts for Slot #1 in localStorage while preserving canonical NITNEM_SECTION_STUBS
    let slot1SanitizedMirrorNeeded = false;
    const devSlot1 = adminDeviceOverridesMemory.get(1);
    if (devSlot1) {
      const sanDev = sanitizeSlot1PrabhatRecord(devSlot1);
      if (sanDev.changed) {
        adminDeviceOverridesMemory.set(1, sanDev.rec);
        slot1SanitizedMirrorNeeded = true;
      }
    }
    const slot1Mem = slotStoreMemory.get(1);
    if (slot1Mem) {
      let nextSlot1 = slot1Mem;
      const sanPrabhat = sanitizeSlot1PrabhatRecord(nextSlot1);
      if (sanPrabhat.changed) {
        nextSlot1 = sanPrabhat.rec;
        slot1SanitizedMirrorNeeded = true;
      }
      if (nextSlot1.rawJson) {
        const cleaned = stripDummySlot1FromRawJson(nextSlot1.rawJson);
        const rawItems = extractRawItemsFromJson(cleaned.rawJson);
        const nonLegacyItems = rawItems.filter((it) => {
          const id = String(it?.id || '').trim();
          return !isObsoleteLegacyNitnemId(id);
        });
        const removedLegacy = rawItems.length - nonLegacyItems.length;
        if (cleaned.removed > 0 || removedLegacy > 0) {
          nextSlot1 = {
            ...nextSlot1,
            rawJson: nonLegacyItems.length > 0 ? JSON.stringify(nonLegacyItems, null, 2) : '',
            itemCount: nonLegacyItems.length,
            updatedAt: Math.max(nextSlot1.updatedAt || 0, Date.now()),
          };
          slot1SanitizedMirrorNeeded = true;
        }
      }
      if (slot1SanitizedMirrorNeeded) {
        slotStoreMemory.set(1, nextSlot1);
      }
    }
    if (slot1SanitizedMirrorNeeded) {
      syncLocalStorageMirror();
    }
    const legacySlot1Key = `${SAHEB_LEGACY_SLOT_PREFIX}slot-1-nitnem`;
    const legacySlot1Val = localStorage.getItem(legacySlot1Key);
    if (legacySlot1Val && DUMMY_SLOT1_PHRASES.some((p) => legacySlot1Val.toLowerCase().includes(p.toLowerCase()))) {
      const freshSlot1 = slotStoreMemory.get(1);
      if (freshSlot1?.rawJson) {
        try {
          localStorage.setItem(
            legacySlot1Key,
            JSON.stringify({
              rawJson: freshSlot1.rawJson,
              updatedAt: freshSlot1.updatedAt,
              itemCount: freshSlot1.itemCount,
            })
          );
        } catch {
          localStorage.removeItem(legacySlot1Key);
        }
      } else {
        localStorage.removeItem(legacySlot1Key);
      }
      syncLocalStorageMirror();
    }

    ensureSlot1BandichhodVandana();
  } catch {}
}

export function refreshSahebStoreFromLocalStorage(): void {
  hydrateSyncFromLocalStorage();
}

function mergeLegacySggsIntoSlot8(extraItems: Record<string, unknown>[]): void {
  if (extraItems.length === 0) return;
  const existing = slotStoreMemory.get(8);
  const currentItems = existing?.rawJson ? extractRawItemsFromJson(existing.rawJson) : [];
  const seen = new Set(currentItems.map((it) => String(it.id || '')));
  const combined = [...currentItems];
  for (const item of extraItems) {
    const id = String(item.id || '');
    if (!id || !seen.has(id)) {
      if (id) seen.add(id);
      combined.push(item);
    }
  }
  slotStoreMemory.set(8, {
    slotNumber: 8,
    slotId: 'slot-8-sggs',
    rawJson: JSON.stringify(combined, null, 2),
    overrides: existing?.overrides || {},
    deletedIds: existing?.deletedIds || [],
    itemCount: combined.length,
    updatedAt: Math.max(existing?.updatedAt || 0, Date.now()),
  });
}

// ---------------------------------------------------------------------------
// Event Dispatching
// ---------------------------------------------------------------------------

export function emitSlotUpdatedEvents(
  slotNumber: number | 'all',
  action: 'inject' | 'update' | 'delete' | 'purge-single' | 'purge' | 'hydrate' | 'firestore-sync' = 'update',
  itemCount?: number
): void {
  if (typeof window === 'undefined') return;
  const slotId = slotNumber === 'all' ? 'all' : SLOT_NUMBER_TO_ID.get(slotNumber) || 'all';
  window.dispatchEvent(
    new CustomEvent(SAHEB_SLOT_UPDATED_EVENT, {
      detail: { slotNumber, slotId, action, ...(typeof itemCount === 'number' ? { itemCount } : {}) },
    })
  );
  window.dispatchEvent(new Event(SAHEB_DATA_UPDATED_EVENT));
  window.dispatchEvent(
    new CustomEvent(ADMIN_SLOTS_UPDATED_EVENT, {
      detail: { slotId, slotNumber, action, ...(typeof itemCount === 'number' ? { itemCount } : {}) },
    })
  );
  if (slotNumber === 'all' || slotNumber === 2 || slotNumber === 13) {
    window.dispatchEvent(new CustomEvent('sahebworld:sakhis-updated'));
  }
}

// ---------------------------------------------------------------------------
// Core Persist + Firestore Sync
// ---------------------------------------------------------------------------

function syncPromiseWithTimeout(promise: Promise<unknown>, timeoutMs = 2500): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    promise.catch(() => {});
    return Promise.resolve(false);
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(false);
      }
    }, timeoutMs);
    promise
      .then(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(true);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(false);
        }
      });
  });
}

async function persistRecordEverywhere(
  record: SlotStorageRecord,
  action: 'inject' | 'update' | 'delete' | 'purge-single' = 'update'
): Promise<{ ok: boolean; offlineSaved: boolean }> {
  bundledBaselineSlots.delete(record.slotNumber);
  slotStoreMemory.set(record.slotNumber, record);
  adminDeviceOverridesMemory.set(record.slotNumber, record);

  if (typeof window !== 'undefined') {
    try {
      const legacyEnv = {
        rawJson: record.rawJson,
        updatedAt: record.updatedAt,
        itemCount: record.itemCount,
      };
      if (record.rawJson && record.rawJson.trim()) {
        localStorage.setItem(`${SAHEB_LEGACY_SLOT_PREFIX}${record.slotId}`, JSON.stringify(legacyEnv));
      } else {
        localStorage.removeItem(`${SAHEB_LEGACY_SLOT_PREFIX}${record.slotId}`);
      }
    } catch {
      // Quota fallback: IndexedDB holds the full payload safely
    }
    syncLocalStorageMirror();
    syncAdminOverridesStorage();
  }

  await idbPutMasterRecord(record);
  if (record.rawJson && record.rawJson.trim()) {
    await legacyIdbPut(record.slotId, {
      rawJson: record.rawJson,
      updatedAt: record.updatedAt,
      itemCount: record.itemCount,
    });
  } else {
    await legacyIdbDelete(record.slotId);
  }

  emitSlotUpdatedEvents(record.slotNumber, action, record.itemCount);

  const cloudWrite = (async () => {
    const overridesJson = JSON.stringify(record.overrides || {});
    const rawJsonSafe = record.rawJson || '';
    const deletedIdsSafe = Array.from(
      new Set([...(record.deletedIds || []), ...(record.deletedKeys || [])])
    ).slice(0, 2000);

    const CHUNK_SIZE = 650000;
    if (rawJsonSafe.length > CHUNK_SIZE) {
      const totalChunks = Math.ceil(rawJsonSafe.length / CHUNK_SIZE);
      await setDoc(doc(db, 'injected_slots', record.slotId), {
        slotNumber: record.slotNumber,
        slotId: record.slotId,
        isChunked: true,
        totalChunks,
        rawJson: '',
        overridesJson,
        deletedIds: deletedIdsSafe,
        itemCount: record.itemCount,
        updatedAt: record.updatedAt,
      });

      for (let i = 0; i < totalChunks; i++) {
        const chunkData = rawJsonSafe.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'injected_slots', record.slotId, 'chunks', `chunk_${i}`), {
          chunkIndex: i,
          totalChunks,
          chunkData,
          updatedAt: record.updatedAt,
        });
      }

      await setDoc(doc(db, 'saheb_world_public_data', record.slotId), {
        rawJson: '',
        isChunked: true,
        totalChunks,
        updatedAt: record.updatedAt,
        itemCount: record.itemCount,
        slotId: record.slotId,
      });
      for (let i = 0; i < totalChunks; i++) {
        const chunkData = rawJsonSafe.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'saheb_world_public_data', record.slotId, 'chunks', `chunk_${i}`), {
          chunkIndex: i,
          totalChunks,
          chunkData,
          updatedAt: record.updatedAt,
        });
      }
    } else {
      if (
        record.slotNumber >= 1 &&
        record.slotNumber <= 60 &&
        rawJsonSafe.length <= 850_000 &&
        overridesJson.length <= 850_000
      ) {
        await setDoc(doc(db, 'injected_slots', record.slotId), {
          slotNumber: record.slotNumber,
          slotId: record.slotId,
          isChunked: false,
          rawJson: rawJsonSafe,
          overridesJson,
          deletedIds: deletedIdsSafe,
          itemCount: record.itemCount,
          updatedAt: record.updatedAt,
        });
      }
      if (rawJsonSafe.length <= 850_000) {
        await setDoc(doc(db, 'saheb_world_public_data', record.slotId), {
          rawJson: rawJsonSafe,
          isChunked: false,
          updatedAt: record.updatedAt,
          itemCount: record.itemCount,
          slotId: record.slotId,
        });
      }
    }
  })().catch((err) => {
    console.warn('Firestore unified slot sync notice (saved locally in SahebWorldMasterDB):', err);
    throw err;
  });

  const syncedInTime = await syncPromiseWithTimeout(cloudWrite, 2200);
  return {
    ok: true,
    offlineSaved: !syncedInTime || (typeof navigator !== 'undefined' && !navigator.onLine),
  };
}

export async function pushAllSlotsToFirestore(): Promise<number> {
  let count = 0;
  for (const slotNum of slotStoreMemory.keys()) {
    const record = slotStoreMemory.get(slotNum);
    if (record) {
      await persistRecordEverywhere(record, 'update');
      count++;
    }
  }
  return count;
}

// ---------------------------------------------------------------------------
// Built-in Registry & Lazy Slot Loaders
// ---------------------------------------------------------------------------

export function registerBuiltinSlotItems(
  slotOrId: number | string,
  rawItems: Array<Record<string, unknown>>
): void {
  const slotNum = resolveSlotNumber(slotOrId);
  if (!slotNum) return;
  const normalized = rawItems.map((raw, idx) => normalizeRawRecordToSlotItem(raw, slotNum, 'builtin', idx));
  builtinCatalogMemory.set(slotNum, normalized);
}

export async function ensureSlotBuiltinsLoaded(slotOrId: number | string): Promise<SahebSlotItem[]> {
  const slotNum = resolveSlotNumber(slotOrId);
  if (!slotNum) return [];
  if (builtinCatalogMemory.has(slotNum) && builtinCatalogMemory.get(slotNum)!.length > 0) {
    return builtinCatalogMemory.get(slotNum)!;
  }
  if (builtinLoadPromises.has(slotNum)) {
    return builtinLoadPromises.get(slotNum)!;
  }

  const loader = (async (): Promise<SahebSlotItem[]> => {
    try {
      if (slotNum === 1) {
        const mod = await import('../data/nitnemData');
        const sections = await mod.loadAllNitnemSections();
        registerBuiltinSlotItems(
          1,
          sections.map((sec, idx) => {
            const joinVerseField = (langKey: 'hi' | 'pb' | 'en'): string => {
              const vals = sec.verses
                .map((v, vIdx) => {
                  const rawText =
                    langKey === 'en' && v.englishTranslation
                      ? v.englishTranslation
                      : v.bhavarth?.[langKey] || '';
                  const clean = String(rawText || '').trim();
                  if (!clean) return '';
                  return sec.verses.length > 1 ? `(${vIdx + 1}) ${clean}` : clean;
                })
                .filter(Boolean);
              return vals.join('\n');
            };
            const bhHi = joinVerseField('hi') || sec.subtitle?.hi || '';
            const bhPb = joinVerseField('pb') || sec.subtitle?.pb || '';
            const bhEn = joinVerseField('en') || sec.subtitle?.en || '';
            const firstShabdarth = sec.verses.find((v) => v.shabdarth)?.shabdarth;
            const firstEssence = sec.verses.find((v) => v.spiritualEssence)?.spiritualEssence;
            const secAudioUrl = (sec as unknown as { audioUrl?: string }).audioUrl;
            return {
              id: sec.id,
              order: idx + 1,
              sectionId: sec.majorCategoryId || 'prabhat-path',
              title: sec.title,
              lines: {
                hi: sec.verses.flatMap((v) => v.lines.hi),
                pb: sec.verses.flatMap((v) => v.lines.pb),
                en: sec.verses.flatMap((v) => v.lines.en),
              },
              bhavarth: { hi: bhHi, pb: bhPb, en: bhEn },
              ...(bhEn ? { englishTranslation: bhEn } : {}),
              ...(firstShabdarth ? { shabdarth: firstShabdarth } : {}),
              ...(firstEssence ? { contemplation: firstEssence, spiritualEssence: firstEssence } : {}),
              ...(secAudioUrl ? { mediaUrl: secAudioUrl, audioUrl: secAudioUrl } : {}),
              verses: sec.verses,
            };
          })
        );
      } else if (slotNum === 2) {
        const angMod = await import('../data/granths/masterGranthIndex');
        registerBuiltinSlotItems(
          2,
          angMod.SAKHI_SANGRAH_ANG_METADATA.map((ang, idx) => ({
            id: ang.id,
            order: idx + 1,
            sectionId: ang.id,
            title: ang.title,
            lines: [ang.title.hi],
            bhavarth: ang.title,
            totalVerses: 'count' in ang ? ang.count : undefined,
          }))
        );
      } else if (slotNum === 3) {
        const mod = await import('../data/granths/bijakGranth');
        registerBuiltinSlotItems(
          3,
          mod.BIJAK_GRANTH.chapters.map((ch, idx) => ({
            id: ch.id,
            order: ch.chapterNumber || idx + 1,
            sectionId: ch.sectionId || ch.id,
            title: ch.title,
            lines: ch.verses[0]?.lines || [ch.subtitle?.hi || ch.title.hi],
            bhavarth: ch.verses[0]?.bhavarth || ch.description,
            verses: ch.verses,
          }))
        );
      } else if (slotNum === 4) {
        const mod = await import('../data/granths/granthavaliGranth');
        registerBuiltinSlotItems(
          4,
          mod.GRANTHAVALI_GRANTH.chapters.map((ch, idx) => ({
            id: ch.id,
            order: ch.chapterNumber || idx + 1,
            sectionId: ch.sectionId || ch.id,
            title: ch.title,
            lines: ch.verses[0]?.lines || [ch.subtitle?.hi || ch.title.hi],
            bhavarth: ch.verses[0]?.bhavarth || ch.description,
            verses: ch.verses,
          }))
        );
      } else if (slotNum === 5) {
        const mod = await import('../data/granths/kabirSagar');
        registerBuiltinSlotItems(
          5,
          mod.KABIR_SAGAR_GRANTH.chapters.map((ch, idx) => ({
            id: ch.id,
            order: ch.chapterNumber || idx + 1,
            sectionId: ch.sectionId || ch.id,
            title: ch.title,
            lines: ch.verses[0]?.lines || [ch.subtitle?.hi || ch.title.hi],
            bhavarth: ch.verses[0]?.bhavarth || ch.description,
            verses: ch.verses,
          }))
        );
      } else if (slotNum === 6) {
        const mod = await import('../data/ulatvasiQuizData');
        const loaded = await mod.loadAllUlatvasiDatabase().catch(() => mod.ULATVASI_CORE_QUESTIONS || []);
        const list = loaded.length > 0 ? loaded : mod.ULATVASI_CORE_QUESTIONS || [];
        registerBuiltinSlotItems(
          6,
          list.map((q, idx) => ({
            id: q.id,
            order: q.number || idx + 1,
            number: q.number || idx + 1,
            realm: q.realm,
            title: q.title,
            lines: {
              hi: String(q.verse?.hi || '').split('\n').filter(Boolean),
              pb: String(q.verse?.pb || '').split('\n').filter(Boolean),
              en: String(q.verse?.en || '').split('\n').filter(Boolean),
            },
            bhavarth: q.mysticalUnveiling?.deepMeaning || q.literalParadox,
            outwardImagery: q.literalParadox,
            inwardEssence: q.mysticalUnveiling?.deepMeaning || q.clueHint,
          }))
        );
      } else if (slotNum === 7) {
        const mod = await import('../data/granths/shabdawali');
        registerBuiltinSlotItems(
          7,
          mod.SHABDAWALI_GRANTH.chapters.map((ch, idx) => ({
            id: ch.id,
            order: ch.chapterNumber || idx + 1,
            sectionId: ch.sectionId || ch.id,
            title: ch.title,
            lines: ch.verses[0]?.lines || [ch.subtitle?.hi || ch.title.hi],
            bhavarth: ch.verses[0]?.bhavarth || ch.description,
            verses: ch.verses,
          }))
        );
      } else if (slotNum === 8) {
        const [sggsMod, metaMod] = await Promise.all([
          import('../data/sggsKabirBaniData'),
          import('../data/sggsKabirMetadata'),
        ]);
        registerBuiltinSlotItems(
          8,
          sggsMod.SGGS_KABIR_VERSES_COLLECTION.map((v, idx) => ({
            id: v.id,
            order: idx + 1,
            ang: v.ang,
            raag: v.raag,
            category: v.category,
            chapterNum: metaMod.resolveVerseChapterNumber(v) || 1,
            title: v.title,
            moolGurmukhi: v.moolGurmukhi,
            moolDevanagari: v.moolDevanagari,
            moolRoman: v.moolRoman,
            shabdarth: v.shabdarth,
            bhavarth: v.bhavarth,
            chintan: v.chintan,
            acharana: v.acharana,
            samarpan: v.samarpan,
            sggsReference: v.sggsReference,
          }))
        );
      } else if (slotNum === 9) {
        const mod = await import('../data/granths/karNainonDeedar');
        registerBuiltinSlotItems(
          9,
          mod.KAR_NAINON_DEEDAR_VERSES.map((v, idx) => ({
            id: v.id || `knd-${idx + 1}`,
            order: idx + 1,
            sectionId: 'kar-nainon-deedar',
            title: {
              hi: idx === 0 ? 'कर नैनों दीदार — टेक' : `कर नैनों दीदार — पद #${idx}`,
              pb: idx === 0 ? 'ਕਰ ਨੈਨੋ ਦੀਦਾਰ — ਟੇਕ' : `ਕਰ ਨੈਨੋ ਦੀਦਾਰ — ਪਦ #${idx}`,
              en: idx === 0 ? 'Kar Nainon Deedar — Refrain' : `Kar Nainon Deedar — Verse #${idx}`,
            },
            lines: v.lines,
            bhavarth: v.bhavarth,
            ...(v.spiritualEssence ? { spiritualEssence: v.spiritualEssence } : {}),
          }))
        );
      } else if (slotNum === 10) {
        const mod = await import('../data/granths/santoShabdaiShabd');
        registerBuiltinSlotItems(
          10,
          mod.SANTO_SHABDAI_SHABD_VERSES.map((v, idx) => ({
            id: v.id || `ssss-${idx + 1}`,
            order: idx + 1,
            sectionId: 'santo-shabdai-shabd',
            title: {
              hi: idx === 0 ? 'संतो शब्दई शब्द बखाना — टेक' : `संतो शब्दई शब्द बखाना — पद #${idx}`,
              pb: idx === 0 ? 'ਸੰਤੋ ਸ਼ਬਦਈ ਸ਼ਬਦ ਬਖਾਨਾ — ਟੇਕ' : `ਸੰਤੋ ਸ਼ਬਦਈ ਸ਼ਬਦ ਬਖਾਨਾ — ਪਦ #${idx}`,
              en: idx === 0 ? 'Santo Shabdai Shabd — Refrain' : `Santo Shabdai Shabd — Verse #${idx}`,
            },
            lines: v.lines,
            bhavarth: v.bhavarth,
            ...(v.spiritualEssence ? { spiritualEssence: v.spiritualEssence } : {}),
          }))
        );
      } else if (slotNum === 11) {
        const mod = await import('../data/satyanaamDohas');
        registerBuiltinSlotItems(
          11,
          mod.SATYANAAM_SACRED_DOHAS.map((d, idx) => ({
            id: d.id,
            order: idx + 1,
            sectionId: 'satyanaam-dohas',
            title: d.label,
            lines: {
              hi: [...d.lines.hi],
              pb: [...d.lines.pb],
              en: [...d.lines.en],
            },
            bhavarth: d.bhavarth,
            englishTranslation: d.meaningEn,
          }))
        );
      } else if (slotNum === 12) {
        const mod = await import('../data/specialSlotBuiltins');
        registerBuiltinSlotItems(12, mod.BUILTIN_AMRITVANI_ENTRIES as unknown as Array<Record<string, unknown>>);
      } else if (slotNum === 13) {
        const mod = await import('../data/sakhiStarterData');
        const fullMod = await mod.loadFullSakhisModule();
        registerBuiltinSlotItems(
          13,
          fullMod.sakhisDatabase.map((s) => ({
            id: s.id,
            order: s.number,
            number: s.number,
            title: {
              hi: `साखी #${s.number} · ${s.categoryTitle.hi}`,
              pb: `ਸਾਖੀ #${s.number} · ${s.categoryTitle.pb}`,
              en: `Sakhi #${s.number} · ${s.categoryTitle.en}`,
            },
            lines: {
              hi: s.text.hi.split('\n').filter(Boolean),
              pb: s.text.pb.split('\n').filter(Boolean),
              en: s.text.en.split('\n').filter(Boolean),
            },
            bhavarth: s.bhavarth,
            shabdarth: s.wordMeanings,
            chintan: s.contemplation,
            acharana: s.practicalApplication,
            samarpan: s.samarpanPrayer,
          }))
        );
      } else if (slotNum === 21) {
        const mod = await import('../data/specialSlotBuiltins');
        registerBuiltinSlotItems(
          21,
          mod.BUILTIN_GALLERY_FRAMES.map((f) => ({
            id: f.id,
            order: f.order,
            title: f.title,
            lines: {
              hi: [f.subtitle.hi],
              pb: [f.subtitle.pb],
              en: [f.subtitle.en],
            },
            subtitle: f.subtitle,
            bhavarth: f.subtitle,
            ...(f.mediaType ? { mediaType: f.mediaType } : {}),
            ...(f.imageUrl ? { imageUrl: f.imageUrl } : {}),
            ...(f.tags ? { tags: f.tags } : {}),
            ...(f.sacredSvgType ? { sacredSvgType: f.sacredSvgType } : {}),
          }))
        );
      } else if (slotNum === 22) {
        const [specialMod, nitnemMod] = await Promise.all([
          import('../data/specialSlotBuiltins'),
          import('../data/nitnemData'),
        ]);
        const mangalSec = nitnemMod.getNitnemSectionById('poono-4');
        const kahraSec = nitnemMod.getNitnemSectionById('poono-3');
        const mangalList = (mangalSec?.verses || []).map((v, idx) => ({
          id: v.id || `poonam-mangal-${idx + 1}`,
          order: idx + 1,
          type: 'mangal' as const,
          title: {
            hi: `${idx + 1}. मंगल पाठ`,
            pb: `${idx + 1}. ਮੰਗਲ ਪਾਠ`,
            en: `${idx + 1}. Mangal Path`,
          },
          lines: v.lines,
          bhavarth: v.bhavarth,
        }));
        const kahraOffset = mangalList.length;
        const kahraList = (kahraSec?.verses || []).map((v, idx) => ({
          id: v.id || `poonam-kahra-${idx + 1}`,
          order: kahraOffset + idx + 1,
          type: 'kahra' as const,
          title: {
            hi: `${kahraOffset + idx + 1}. कहरा पाठ`,
            pb: `${kahraOffset + idx + 1}. ਕਹਰਾ ਪਾਠ`,
            en: `${kahraOffset + idx + 1}. Kahra Path`,
          },
          lines: v.lines,
          bhavarth: v.bhavarth,
        }));
        const mangalItems = [...mangalList, ...kahraList];
        registerBuiltinSlotItems(22, [
          {
            id: 'chouka-ardas-main',
            order: 0,
            title: {
              hi: specialMod.ARDAS_TEXT.hi.title,
              pb: specialMod.ARDAS_TEXT.pb.title,
              en: specialMod.ARDAS_TEXT.en.title,
            },
            lines: {
              hi: specialMod.ARDAS_TEXT.hi.stanzas,
              pb: specialMod.ARDAS_TEXT.pb.stanzas,
              en: specialMod.ARDAS_TEXT.en.stanzas,
            },
            bhavarth: {
              hi: specialMod.ARDAS_TEXT.hi.subtitle,
              pb: specialMod.ARDAS_TEXT.pb.subtitle,
              en: specialMod.ARDAS_TEXT.en.subtitle,
            },
          },
          ...mangalItems,
        ]);
      } else if (slotNum === 23) {
        const mod = await import('../data/specialSlotBuiltins');
        registerBuiltinSlotItems(
          23,
          mod.CORE_SPIRITUAL_QA.map((q) => ({
            id: q.id,
            order: q.order,
            category: q.category,
            title: q.question,
            lines: q.vachan
              ? { hi: [q.vachan.hi], pb: [q.vachan.pb], en: [q.vachan.en] }
              : { hi: [q.answer.hi], pb: [q.answer.pb], en: [q.answer.en] },
            bhavarth: q.answer,
          }))
        );
      } else if (slotNum === 19) {
        const mod = await import('../data/dasSutraData');
        const sutras = mod.TEN_SATYA_VACHAN_SUTRAS || [];
        if (Array.isArray(sutras) && sutras.length > 0) {
          registerBuiltinSlotItems(
            19,
            sutras.map((s) => ({
              id: `das-sutra-${s.num}`,
              order: s.num,
              title: s.sutra,
              lines: { hi: [s.sutra.hi], pb: [s.sutra.pb], en: [s.sutra.en] },
              bhavarth: s.bhavarth,
              lifeMessage: s.lifeMessage,
            }))
          );
        }
      } else if (slotNum === 40) {
        const mod = await import('../data/acharyaParamparaData');
        registerBuiltinSlotItems(
          40,
          mod.VANSH_1_TO_16.map((v) => ({
            id: v.id,
            order: v.vanshNumber,
            orderNumber: v.orderNumber,
            vanshNumber: v.vanshNumber,
            category: v.seat.hi,
            title: v.title,
            lines: {
              hi: [v.role.hi, v.seat.hi],
              pb: [v.role.pb, v.seat.pb],
              en: [v.role.en, v.seat.en],
            },
            bhavarth: v.desc,
            context: v.role,
          }))
        );
      } else if (slotNum === 58) {
        const mod = await import('../data/rehatnamaData');
        registerBuiltinSlotItems(
          58,
          mod.REHATNAMA_50_RULES.map((r) => ({
            id: r.id,
            order: r.ruleNumber,
            orderNumber: r.orderNumber,
            ruleNumber: r.ruleNumber,
            category: r.category,
            title: r.title,
            lines: {
              hi: [r.ruleText.hi],
              pb: [r.ruleText.pb],
              en: [r.ruleText.en],
            },
            bhavarth: r.commentary,
          }))
        );
      } else if (slotNum === 60) {
        const mod = await import('./sharedMediaPool');
        registerBuiltinSlotItems(
          60,
          mod.SACRED_WALLPAPER_POOL_SEED.map((w) => ({
            id: w.id,
            order: w.order,
            sectionId: mod.getWallpaperCategory(w),
            title: w.title,
            lines: {
              hi: [w.subtitle.hi],
              pb: [w.subtitle.pb],
              en: [w.subtitle.en],
            },
            subtitle: w.subtitle,
            bhavarth: w.subtitle,
            mediaType: 'image',
            imageUrl: w.imageUrl,
            tags: w.tags,
          }))
        );
      }
    } catch (err) {
      console.warn(`Lazy built-in catalog load notice for Slot #${slotNum}:`, err);
    } finally {
      builtinLoadPromises.delete(slotNum);
    }
    return builtinCatalogMemory.get(slotNum) || [];
  })();

  builtinLoadPromises.set(slotNum, loader);
  return loader;
}

// ---------------------------------------------------------------------------
// Public Unified CRUD API (Used by Admin Injector AND all 59 Slot Screens)
// ---------------------------------------------------------------------------

export function getSlotRecord(slotOrId: number | string): SlotStorageRecord | null {
  const slotNum = resolveSlotNumber(slotOrId);
  if (!slotNum) return null;
  return slotStoreMemory.get(slotNum) || null;
}

export function getSlotRawJsonString(slotOrId: number | string): string {
  return getSlotRecord(slotOrId)?.rawJson || '';
}

export function getSlotUpdatedAt(slotOrId: number | string): number | null {
  return getSlotRecord(slotOrId)?.updatedAt ?? null;
}

export function getSlotBuiltinOverrides(slotOrId: number | string): Record<string, Record<string, unknown>> {
  return getSlotRecord(slotOrId)?.overrides || {};
}

export function getSlotDeletedIds(slotOrId: number | string): string[] {
  return getSlotRecord(slotOrId)?.deletedIds || [];
}

export function getSlotInjectedItemsRaw(slotOrId: number | string): Record<string, unknown>[] {
  const slotId = resolveCanonicalSlotId(slotOrId) || '';
  const rec = getSlotRecord(slotOrId);
  if (!rec?.rawJson) return [];
  const deletedSet = new Set([...(rec.deletedIds || []), ...(rec.deletedKeys || [])]);
  if (deletedSet.has(RAW_CLEARED_TOMBSTONE)) return [];
  return extractRawItemsFromJson(rec.rawJson).filter(
    (raw, idx) => !isRawItemDeleted(raw, deletedSet, slotId, idx)
  );
}

/**
 * Core Unified Reader:
 * Returns `[...builtInDefaultItems (with admin overrides applied & deletions removed), ...adminInjectedItems]`
 * for any `slotNumber` (`1` to `59`), sorted ascending with stray Smart Paste tags stripped.
 */
export function getSlotItems(slotNumber: number): SahebSlotItem[] {
  const slotNum = resolveSlotNumber(slotNumber);
  if (!slotNum) return [];

  const slotId = SLOT_NUMBER_TO_ID.get(slotNum) || `slot-${slotNum}`;
  const record = slotStoreMemory.get(slotNum);
  const overrides = record?.overrides || {};
  const deletedSet = new Set([...(record?.deletedIds || []), ...(record?.deletedKeys || [])]);

  const builtinDeletedSet = new Set(
    Array.from(deletedSet).filter((t) => t !== RAW_CLEARED_TOMBSTONE)
  );
  const builtinItems = (builtinCatalogMemory.get(slotNum) || [])
    .filter((b, idx) => {
      if (deletedSet.has(b.id) || (b.compositeKey && deletedSet.has(b.compositeKey))) {
        return false;
      }
      return !isRawItemDeleted(
        {
          id: b.id,
          compositeKey: b.compositeKey,
          sectionId: b.sectionId,
          title: b.title,
        },
        builtinDeletedSet,
        slotId,
        idx
      );
    })
    .map((b, idx) => {
      const ov = overrides[b.id];
      if (!ov) return b;
      const mergedRaw: Record<string, unknown> = {
        ...(b.raw || {}),
        ...ov,
        id: b.id,
        order: ov.order ?? b.order,
      };
      return normalizeRawRecordToSlotItem(mergedRaw, slotNum, 'edited', idx);
    });

  const rawCleared = deletedSet.has(RAW_CLEARED_TOMBSTONE);
  const injectedRaw =
    !rawCleared && record?.rawJson && !isLegacyPlaceholderSlotPayload(slotNum, record.rawJson)
      ? extractRawItemsFromJson(record.rawJson)
      : [];
  const normalizeSlot1TitleKey = (t: string) =>
    toAsciiDigits(String(t || ''))
      .replace(/^\d+\s*[.):।\-–—]*\s*/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  const builtinTitleKeys =
    slotNum === 1
      ? new Set(builtinItems.map((b) => normalizeSlot1TitleKey(b.title.hi)).filter(Boolean))
      : new Set<string>();
  const injectedNormalized = injectedRaw
    .filter((raw, idx) => !isRawItemDeleted(raw, deletedSet, slotId, idx))
    .map((raw, idx) => normalizeRawRecordToSlotItem(raw, slotNum, 'injected', idx))
    .filter((it) => {
      if (slotNum !== 1 || it.id === BANDICHHOD_VANDANA_ID) return true;
      if (isObsoleteLegacyNitnemId(it.id)) return false;
      const normTitle = normalizeSlot1TitleKey(it.title.hi);
      if (normTitle && builtinTitleKeys.has(normTitle)) return false;
      return true;
    });

  // If an injected item carries the exact same id as a built-in item, let the injected item take precedence without duplicates
  const injectedIds = new Set(injectedNormalized.map((it) => it.id));
  const merged = [
    ...builtinItems.filter((b) => !injectedIds.has(b.id)),
    ...injectedNormalized,
  ];

  return merged
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const cmp = strictNumericalCompare(a.item.raw || a.item, b.item.raw || b.item);
      if (cmp !== 0) return cmp;
      if (a.item.order !== b.item.order) return a.item.order - b.item.order;
      return a.idx - b.idx;
    })
    .map((entry) => entry.item);
}

/**
 * Replaces the injected JSON payload for a slot while preserving existing built-in overrides/deletions.
 */
export async function setSlotInjectedPayload(
  slotOrId: number | string,
  rawJson: string,
  itemCountOverride?: number
): Promise<{ ok: boolean; itemCount: number; offlineSaved: boolean }> {
  const slotNum = resolveSlotNumber(slotOrId);
  const slotId = resolveCanonicalSlotId(slotOrId);
  if (!slotNum || !slotId) {
    return { ok: false, itemCount: 0, offlineSaved: true };
  }

  const sanitizedRaw = sanitizeRawPayloadTags(rawJson);
  const items = extractRawItemsFromJson(sanitizedRaw);
  const existing = slotStoreMemory.get(slotNum);
  const itemTokenSet = new Set<string>();
  items.forEach((it, idx) => {
    collectRawItemDeletionTokens(it, slotId, idx).forEach((t) => itemTokenSet.add(t));
  });

  const existingDeleted = Array.from(new Set([...(existing?.deletedIds || []), ...(existing?.deletedKeys || [])]));
  let nextDeleted: string[];
  if (items.length > 0 && sanitizedRaw.trim()) {
    nextDeleted = existingDeleted.filter((t) => t !== RAW_CLEARED_TOMBSTONE && !itemTokenSet.has(t));
  } else {
    nextDeleted = Array.from(new Set([...existingDeleted, RAW_CLEARED_TOMBSTONE]));
  }

  const record: SlotStorageRecord = {
    slotNumber: slotNum,
    slotId,
    rawJson: items.length > 0 ? sanitizedRaw : '',
    overrides: existing?.overrides || {},
    deletedIds: nextDeleted,
    deletedKeys: nextDeleted,
    itemCount: items.length > 0 ? (itemCountOverride ?? items.length) : 0,
    updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
  };

  const res = await persistRecordEverywhere(record, 'inject');
  return { ok: res.ok, itemCount: record.itemCount, offlineSaved: res.offlineSaved };
}

/**
 * Permanently deletes items from a slot's injected/preseeded payload while recording tombstones
 * (including RAW_CLEARED_TOMBSTONE when emptied) so bundled backups cannot resurrect them on reload.
 */
export async function clearOrDeleteSlotPayloadItems(
  slotOrId: number | string,
  nextRawJson: string,
  nextItemCount: number,
  deletedTokens: string[] = []
): Promise<{ ok: boolean; itemCount: number; offlineSaved: boolean }> {
  const slotNum = resolveSlotNumber(slotOrId);
  const slotId = resolveCanonicalSlotId(slotOrId);
  if (!slotNum || !slotId) {
    return { ok: false, itemCount: 0, offlineSaved: true };
  }

  const existing = slotStoreMemory.get(slotNum);
  const cleanRaw = nextItemCount > 0 ? sanitizeRawPayloadTags(nextRawJson) : '';
  const items = cleanRaw ? extractRawItemsFromJson(cleanRaw) : [];
  const finalCount = items.length > 0 ? (nextItemCount || items.length) : 0;

  const nextOverrides = { ...(existing?.overrides || {}) };
  deletedTokens.forEach((tok) => {
    delete nextOverrides[tok];
  });

  const mergedDeleted = Array.from(
    new Set([
      ...(existing?.deletedIds || []),
      ...(existing?.deletedKeys || []),
      ...deletedTokens.filter(Boolean),
      ...(finalCount === 0 ? [RAW_CLEARED_TOMBSTONE] : []),
    ])
  ).filter((tok) => (finalCount > 0 ? tok !== RAW_CLEARED_TOMBSTONE : true));

  const record: SlotStorageRecord = {
    slotNumber: slotNum,
    slotId,
    rawJson: finalCount > 0 ? cleanRaw : '',
    overrides: nextOverrides,
    deletedIds: mergedDeleted,
    deletedKeys: mergedDeleted,
    itemCount: finalCount,
    updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
  };

  const res = await persistRecordEverywhere(record, 'delete');
  return { ok: res.ok, itemCount: record.itemCount, offlineSaved: res.offlineSaved };
}

/**
 * Resets a slot cleanly to canonical data, clearing all deletion tombstones and overrides.
 */
export async function resetSlotToCanonicalPayload(
  slotOrId: number | string,
  canonicalRawJson: string,
  itemCountOverride?: number
): Promise<{ ok: boolean; itemCount: number; offlineSaved: boolean }> {
  const slotNum = resolveSlotNumber(slotOrId);
  const slotId = resolveCanonicalSlotId(slotOrId);
  if (!slotNum || !slotId) {
    return { ok: false, itemCount: 0, offlineSaved: true };
  }

  const sanitizedRaw = sanitizeRawPayloadTags(canonicalRawJson);
  const items = extractRawItemsFromJson(sanitizedRaw);
  const existing = slotStoreMemory.get(slotNum);
  const record: SlotStorageRecord = {
    slotNumber: slotNum,
    slotId,
    rawJson: sanitizedRaw,
    overrides: {},
    deletedIds: [],
    deletedKeys: [],
    itemCount: itemCountOverride ?? items.length,
    updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
  };

  const res = await persistRecordEverywhere(record, 'inject');
  return { ok: res.ok, itemCount: record.itemCount, offlineSaved: res.offlineSaved };
}

/**
 * Appends or updates a single injected verse/entry in `slotNumber` (`1`–`59`)
 * and dispatches `saheb-slot-updated` + `saheb-data-updated`.
 */
export async function saveInjectedItem(
  slotNumber: number,
  item: Record<string, unknown>
): Promise<SahebSlotItem> {
  const slotNum = resolveSlotNumber(slotNumber) || 1;
  const slotId = SLOT_NUMBER_TO_ID.get(slotNum) || `slot-${slotNum}`;
  const cleanedItem = sanitizeJsonStringsDeep(item) as Record<string, unknown>;
  const existing = slotStoreMemory.get(slotNum);
  const currentList = existing?.rawJson ? extractRawItemsFromJson(existing.rawJson) : [];

  const targetId = String(cleanedItem.id || `${slotId}-item-${Date.now().toString(36)}`);
  cleanedItem.id = targetId;

  const existingIdx = currentList.findIndex((it) => String(it.id || '') === targetId);
  const nextList = [...currentList];
  if (existingIdx >= 0) {
    nextList[existingIdx] = { ...nextList[existingIdx], ...cleanedItem };
  } else {
    nextList.push(cleanedItem);
  }

  const nextSorted = nextList
    .map((entry, idx) => ({ entry, idx, order: extractOrderNumber(entry, idx) }))
    .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.idx - b.idx))
    .map((x) => x.entry);

  const savedTokens = new Set(collectRawItemDeletionTokens(cleanedItem, slotId, existingIdx >= 0 ? existingIdx : nextList.length - 1));
  savedTokens.add(targetId);

  const nextDeletedAfterSave = Array.from(
    new Set([...(existing?.deletedIds || []), ...(existing?.deletedKeys || [])])
  ).filter((id) => id !== RAW_CLEARED_TOMBSTONE && !savedTokens.has(id));

  const record: SlotStorageRecord = {
    slotNumber: slotNum,
    slotId,
    rawJson: JSON.stringify(nextSorted, null, 2),
    overrides: existing?.overrides || {},
    deletedIds: nextDeletedAfterSave,
    deletedKeys: nextDeletedAfterSave,
    itemCount: nextSorted.length,
    updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
  };

  await persistRecordEverywhere(record, 'inject');
  return normalizeRawRecordToSlotItem(cleanedItem, slotNum, 'injected', Math.max(0, existingIdx));
}

/**
 * Updates OR deletes ANY item (whether admin-injected OR built-in default) in `slotNumber` (`1`–`59`).
 * - Passing `updatedItem = null` deletes an injected item OR marks a built-in item deleted (tombstone).
 * - Passing an `updatedItem` object updates an injected item OR saves a built-in override.
 */
export async function updateOrDeleteAnyItem(
  slotNumber: number,
  itemId: string,
  updatedItem: Record<string, unknown> | null
): Promise<{
  ok: boolean;
  action: 'updated-injected' | 'deleted-injected' | 'updated-builtin' | 'deleted-builtin' | 'not-found';
  errorHi?: string;
}> {
  const slotNum = resolveSlotNumber(slotNumber);
  const slotId = resolveCanonicalSlotId(slotNumber);
  if (!slotNum || !slotId) return { ok: false, action: 'not-found', errorHi: 'अमान्य स्लॉट संख्या' };

  const existing = slotStoreMemory.get(slotNum) || {
    slotNumber: slotNum,
    slotId,
    rawJson: '',
    overrides: {},
    deletedIds: [],
    itemCount: 0,
    updatedAt: Date.now(),
  };

  const injectedList = existing.rawJson ? extractRawItemsFromJson(existing.rawJson) : [];
  const injIdx = injectedList.findIndex(
    (it, i) =>
      String(it.id || `${slotId}-item-${i + 1}`) === itemId ||
      (typeof it.compositeKey === 'string' && it.compositeKey === itemId)
  );

  // Case 1: Target is an admin-injected / preseeded rawJson item
  if (injIdx >= 0) {
    if (updatedItem === null) {
      const targetRaw = injectedList[injIdx];
      const tokens = collectRawItemDeletionTokens(targetRaw, slotId, injIdx);
      const nextInjected = injectedList.filter(
        (it, i) =>
          i !== injIdx &&
          String(it.id || `${slotId}-item-${i + 1}`) !== itemId &&
          String(it.compositeKey || '') !== itemId
      );
      const nextOverrides = { ...(existing.overrides || {}) };
      delete nextOverrides[itemId];
      tokens.forEach((t) => delete nextOverrides[t]);

      const nextDeleted = Array.from(
        new Set([
          ...(existing.deletedIds || []),
          ...(existing.deletedKeys || []),
          itemId,
          ...tokens,
          ...(nextInjected.length === 0 ? [RAW_CLEARED_TOMBSTONE] : []),
        ])
      );

      const nextRecord: SlotStorageRecord = {
        ...existing,
        rawJson: nextInjected.length > 0 ? JSON.stringify(nextInjected, null, 2) : '',
        overrides: nextOverrides,
        deletedIds: nextDeleted,
        deletedKeys: nextDeleted,
        itemCount: nextInjected.length,
        updatedAt: nextMonotonicTimestamp(existing.updatedAt),
      };
      await persistRecordEverywhere(nextRecord, 'delete');
      return { ok: true, action: 'deleted-injected' };
    }

    const cleanedUpdate = sanitizeJsonStringsDeep(updatedItem) as Record<string, unknown>;
    const nextInjected = [...injectedList];
    nextInjected[injIdx] = {
      ...nextInjected[injIdx],
      ...cleanedUpdate,
      id: itemId,
    };
    const nextDeleted = Array.from(
      new Set([...(existing.deletedIds || []), ...(existing.deletedKeys || [])])
    ).filter((id) => id !== RAW_CLEARED_TOMBSTONE && id !== itemId);
    const nextRecord: SlotStorageRecord = {
      ...existing,
      rawJson: JSON.stringify(nextInjected, null, 2),
      deletedIds: nextDeleted,
      deletedKeys: nextDeleted,
      itemCount: nextInjected.length,
      updatedAt: nextMonotonicTimestamp(existing.updatedAt),
    };
    await persistRecordEverywhere(nextRecord, 'update');
    return { ok: true, action: 'updated-injected' };
  }

  // Case 2: Target is a built-in default item (save override or deletion tombstone)
  if (updatedItem === null) {
    const matchedBuiltin = (builtinCatalogMemory.get(slotNum) || []).find(
      (b) => b.id === itemId || b.compositeKey === itemId
    );
    const extraTokens: string[] = [];
    if (matchedBuiltin?.compositeKey) extraTokens.push(matchedBuiltin.compositeKey);

    const nextDeleted = Array.from(
      new Set([
        ...(existing.deletedIds || []),
        ...(existing.deletedKeys || []),
        itemId,
        ...extraTokens,
      ])
    );
    const nextOverrides = { ...(existing.overrides || {}) };
    delete nextOverrides[itemId];
    const nextRecord: SlotStorageRecord = {
      ...existing,
      overrides: nextOverrides,
      deletedIds: nextDeleted,
      deletedKeys: nextDeleted,
      updatedAt: nextMonotonicTimestamp(existing.updatedAt),
    };
    await persistRecordEverywhere(nextRecord, 'delete');
    return { ok: true, action: 'deleted-builtin' };
  }

  const cleanedBuiltinUpdate = sanitizeJsonStringsDeep(updatedItem) as Record<string, unknown>;
  const nextOverrides = {
    ...(existing.overrides || {}),
    [itemId]: {
      ...(existing.overrides?.[itemId] || {}),
      ...cleanedBuiltinUpdate,
      id: itemId,
    },
  };
  const nextDeleted = Array.from(
    new Set([...(existing.deletedIds || []), ...(existing.deletedKeys || [])])
  ).filter((id) => id !== itemId);
  const nextRecord: SlotStorageRecord = {
    ...existing,
    overrides: nextOverrides,
    deletedIds: nextDeleted,
    deletedKeys: nextDeleted,
    updatedAt: nextMonotonicTimestamp(existing.updatedAt),
  };
  await persistRecordEverywhere(nextRecord, 'update');
  return { ok: true, action: 'updated-builtin' };
}

/**
 * Restores a previously edited or deleted built-in item back to its original default.
 */
export async function restoreBuiltinItem(
  slotNumber: number,
  itemId: string
): Promise<{ ok: boolean; errorHi?: string }> {
  const slotNum = resolveSlotNumber(slotNumber);
  const slotId = resolveCanonicalSlotId(slotNumber);
  if (!slotNum || !slotId) return { ok: false, errorHi: 'अमान्य स्लॉट संख्या' };
  const existing = slotStoreMemory.get(slotNum);
  if (!existing) return { ok: true };

  const nextOverrides = { ...(existing.overrides || {}) };
  delete nextOverrides[itemId];
  const nextDeleted = Array.from(
    new Set([...(existing.deletedIds || []), ...(existing.deletedKeys || [])])
  ).filter((id) => id !== itemId);

  const nextRecord: SlotStorageRecord = {
    ...existing,
    overrides: nextOverrides,
    deletedIds: nextDeleted,
    deletedKeys: nextDeleted,
    updatedAt: nextMonotonicTimestamp(existing.updatedAt),
  };
  await persistRecordEverywhere(nextRecord, 'update');
  return { ok: true };
}

export async function purgeSlotData(slotOrId: number | string): Promise<void> {
  const slotNum = resolveSlotNumber(slotOrId);
  const slotId = resolveCanonicalSlotId(slotOrId);
  if (!slotNum || !slotId) return;

  bundledBaselineSlots.delete(slotNum);
  slotStoreMemory.delete(slotNum);
  if (bundledOverridesMemory.has(slotNum)) {
    adminDeviceOverridesMemory.set(slotNum, {
      slotNumber: slotNum,
      slotId,
      rawJson: '',
      overrides: {},
      deletedIds: [RAW_CLEARED_TOMBSTONE],
      deletedKeys: [RAW_CLEARED_TOMBSTONE],
      itemCount: 0,
      updatedAt: Date.now(),
    });
  } else {
    adminDeviceOverridesMemory.delete(slotNum);
  }
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(`${SAHEB_LEGACY_SLOT_PREFIX}${slotId}`);
    } catch {}
    syncLocalStorageMirror();
    syncAdminOverridesStorage();
  }
  await idbDeleteMasterRecord(slotNum);
  await legacyIdbDelete(slotId);

  emitSlotUpdatedEvents(slotNum, 'purge-single');

  const cloudDel = Promise.all([
    deleteDoc(doc(db, 'injected_slots', slotId)).catch(() => {}),
    deleteDoc(doc(db, 'saheb_world_public_data', slotId)).catch(() => {}),
  ]);
  await syncPromiseWithTimeout(cloudDel, 2000);
}

export async function purgeAllSlotsData(): Promise<void> {
  bundledBaselineSlots.clear();
  slotStoreMemory.clear();
  adminDeviceOverridesMemory.clear();
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(SAHEB_LOCAL_STORAGE_KEY);
      localStorage.removeItem(SAHEB_ADMIN_OVERRIDES_STORAGE_KEY);
      localStorage.removeItem(SAHEB_LEGACY_CONSOLIDATED_KEY);
      for (const s of SAHEB_59_SLOTS) {
        localStorage.removeItem(`${SAHEB_LEGACY_SLOT_PREFIX}${s.slotId}`);
      }
    } catch {}
  }
  await idbClearAllMasterRecords();
  await legacyIdbClearAll();
  emitSlotUpdatedEvents('all', 'purge');
}

export function getAllSlotRecordsSnapshot(): SlotStorageRecord[] {
  return Array.from(slotStoreMemory.values()).map((rec) => {
    const mergedDeleted = Array.from(new Set([...(rec.deletedIds || []), ...(rec.deletedKeys || [])]));
    return {
      ...rec,
      overrides: { ...(rec.overrides || {}) },
      deletedIds: mergedDeleted,
      deletedKeys: [...mergedDeleted],
    };
  });
}

export function getAllAdminOverridesPayload(): SahebAdminOverridesPayload {
  const slots: Record<string, Partial<SlotStorageRecord>> = {};
  let latestUpdatedAt = 0;

  for (let slotNum = 1; slotNum <= 60; slotNum++) {
    const slotId = SLOT_NUMBER_TO_ID.get(slotNum) || `slot-${slotNum}`;
    const deviceOverride = adminDeviceOverridesMemory.get(slotNum);
    const bundledOverride = bundledOverridesMemory.get(slotNum);
    const memRec = slotStoreMemory.get(slotNum);

    let candidate: SlotStorageRecord | undefined;
    if (bundledOverride && deviceOverride) {
      candidate = mergeSlotRecordNonDestructive(bundledOverride, deviceOverride, {
        incomingHasAuthoritativeDeletes: true,
      });
    } else {
      candidate =
        deviceOverride ||
        bundledOverride ||
        (memRec && !bundledBaselineSlots.has(slotNum) ? memRec : undefined);
    }
    if (!candidate) continue;

    if (slotNum === 1 && !deviceOverride && !bundledOverride && (!memRec || bundledBaselineSlots.has(1))) {
      continue;
    }

    const mergedDeleted = Array.from(
      new Set([...(candidate.deletedIds || []), ...(candidate.deletedKeys || [])])
    );
    const hasRaw = Boolean(candidate.rawJson && candidate.rawJson.trim());
    const hasOverrides = Boolean(candidate.overrides && Object.keys(candidate.overrides).length > 0);
    const hasDeletes = mergedDeleted.length > 0;
    if (!hasRaw && !hasOverrides && !hasDeletes) continue;

    const upd = typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now();
    if (upd > latestUpdatedAt) latestUpdatedAt = upd;

    slots[slotId] = {
      slotNumber: slotNum,
      slotId,
      rawJson: candidate.rawJson || '',
      overrides: candidate.overrides || {},
      deletedIds: mergedDeleted,
      deletedKeys: mergedDeleted,
      itemCount: typeof candidate.itemCount === 'number' ? candidate.itemCount : 0,
      updatedAt: upd,
    };
  }

  const bundledImages =
    bundledAdminOverrides &&
    typeof bundledAdminOverrides === 'object' &&
    Array.isArray((bundledAdminOverrides as Record<string, unknown>).images)
      ? ((bundledAdminOverrides as Record<string, unknown>).images as unknown[])
      : undefined;

  return {
    version: 1,
    updatedAt: latestUpdatedAt || Date.now(),
    ...(bundledImages ? { images: bundledImages } : {}),
    slots,
  };
}

export function exportAllAdminOverridesJsonString(): string {
  return JSON.stringify(getAllAdminOverridesPayload(), null, 2);
}

export function getSlotMediaImages(slotOrId: number | string): SlotMediaImageItem[] {
  const slotNum = resolveSlotNumber(slotOrId);
  const slotId = resolveCanonicalSlotId(slotOrId);
  if (!slotNum || !slotId) return [];

  const rawItems = getSlotInjectedItemsRaw(slotNum);
  const images: SlotMediaImageItem[] = [];
  rawItems.forEach((item, idx) => {
    const mediaType = typeof item.mediaType === 'string' ? item.mediaType.trim().toLowerCase() : '';
    const itemType = typeof item.type === 'string' ? item.type.trim().toLowerCase() : '';
    const rawUrl = typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '';
    const isImageItem =
      Boolean(rawUrl) &&
      (mediaType === 'image' ||
        itemType === 'local_image' ||
        itemType === 'cloudinary_image' ||
        (!Array.isArray(item.lines) && !Array.isArray(item.verses)));
    if (!isImageItem) return;

    const fallbackTitle =
      slotNum === 14 ? `पावन दर्शन ${images.length + 1}` : `पावन चित्र ${images.length + 1}`;
    const subtitleSrc = item.subtitle ?? item.bhavarth ?? item.caption;
    const subtitle = subtitleSrc ? toExplanationTriple(subtitleSrc) : undefined;
    const hasSubtitle = Boolean(subtitle && (subtitle.hi || subtitle.pb || subtitle.en));
    const tags = Array.isArray(item.tags)
      ? item.tags.map((t) => String(t).trim()).filter(Boolean)
      : undefined;

    const normalizedUrl = mapCloudinaryToLocalAsset(rawUrl);
    if (!normalizedUrl) return;

    images.push({
      id: String(item.id || `${slotId}-img-${idx + 1}`),
      order: extractOrderNumber(item, idx),
      mediaType: 'image',
      imageUrl: normalizedUrl,
      objectFit: item.objectFit === 'cover' ? 'cover' : 'contain',
      title: toLocTriple(item.title, fallbackTitle),
      ...(hasSubtitle ? { subtitle } : {}),
      ...(tags && tags.length > 0 ? { tags } : {}),
    });
  });

  return images
    .map((img, idx) => ({ img, idx }))
    .sort((a, b) => (a.img.order !== b.img.order ? a.img.order - b.img.order : a.idx - b.idx))
    .map((entry) => entry.img);
}

export async function saveSlotMediaImages(
  slotOrId: number | string,
  images: SlotMediaImageItem[]
): Promise<{ ok: boolean; itemCount: number; offlineSaved: boolean }> {
  const slotNum = resolveSlotNumber(slotOrId);
  const slotId = resolveCanonicalSlotId(slotOrId);
  if (!slotNum || !slotId) {
    return { ok: false, itemCount: 0, offlineSaved: true };
  }

  const existing = slotStoreMemory.get(slotNum);
  const deletedSet = new Set([...(existing?.deletedIds || []), ...(existing?.deletedKeys || [])]);
  const existingRawItems =
    existing?.rawJson && !deletedSet.has(RAW_CLEARED_TOMBSTONE)
      ? extractRawItemsFromJson(existing.rawJson)
      : [];

  const isRawImageRecord = (item: Record<string, unknown>) => {
    const mediaType = typeof item.mediaType === 'string' ? item.mediaType.trim().toLowerCase() : '';
    const itemType = typeof item.type === 'string' ? item.type.trim().toLowerCase() : '';
    const rawUrl = typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '';
    return (
      Boolean(rawUrl) &&
      (mediaType === 'image' ||
        itemType === 'local_image' ||
        itemType === 'cloudinary_image' ||
        (!Array.isArray(item.lines) && !Array.isArray(item.verses)))
    );
  };

  const previousImageTokens = new Set<string>();
  existingRawItems.forEach((raw, idx) => {
    if (isRawImageRecord(raw)) {
      collectRawItemDeletionTokens(raw, slotId, idx).forEach((t) => previousImageTokens.add(t));
    }
  });

  const preservedNonImageItems = existingRawItems.filter((raw) => !isRawImageRecord(raw));

  const defaultTags =
    slotNum === 60 || slotNum === 48
      ? ['wallpaper', 'teerth']
      : ['darshan'];

  const nextImageRecords: Record<string, unknown>[] = images
    .filter((img) => Boolean(img.imageUrl && img.imageUrl.trim()))
    .map((img, idx) => {
      const id = (img.id && img.id.trim()) || `${slotId}-img-${Date.now().toString(36)}-${idx + 1}`;
      const cleanUrl = mapCloudinaryToLocalAsset(img.imageUrl.trim());
      const titleHi = stripSmartPasteTags(img.title?.hi || '').trim() || `पावन दर्शन ${idx + 1}`;
      const titlePb = stripSmartPasteTags(img.title?.pb || '').trim() || devanagariToGurmukhi(titleHi);
      const titleEn = stripSmartPasteTags(img.title?.en || '').trim() || titleHi;
      const subHi = stripSmartPasteTags(img.subtitle?.hi || '').trim();
      const subPb = stripSmartPasteTags(img.subtitle?.pb || '').trim();
      const subEn = stripSmartPasteTags(img.subtitle?.en || '').trim();
      const hasSub = Boolean(subHi || subPb || subEn);
      const tags = img.tags && img.tags.length > 0 ? img.tags : defaultTags;

      return {
        id,
        order: idx + 1,
        mediaType: 'image',
        type: 'local_image',
        imageUrl: cleanUrl,
        objectFit: img.objectFit === 'cover' ? 'cover' : 'contain',
        title: { hi: titleHi, pb: titlePb, en: titleEn },
        ...(hasSub ? { subtitle: { hi: subHi, pb: subPb, en: subEn } } : {}),
        tags,
        lines: {
          hi: [subHi || titleHi],
          pb: [subPb || titlePb],
          en: [subEn || titleEn],
        },
      };
    });

  const activeImageTokenSet = new Set<string>();
  nextImageRecords.forEach((raw, idx) => {
    collectRawItemDeletionTokens(raw, slotId, idx).forEach((t) => activeImageTokenSet.add(t));
  });

  const removedImageTokens = Array.from(previousImageTokens).filter(
    (tok) => !activeImageTokenSet.has(tok)
  );

  const combinedItems = [...preservedNonImageItems, ...nextImageRecords];
  const nextDeleted = Array.from(
    new Set([
      ...(existing?.deletedIds || []),
      ...(existing?.deletedKeys || []),
      ...removedImageTokens,
    ])
  )
    .filter((tok) => !activeImageTokenSet.has(tok))
    .filter((tok) => (combinedItems.length > 0 ? tok !== RAW_CLEARED_TOMBSTONE : true));

  if (combinedItems.length === 0 && !nextDeleted.includes(RAW_CLEARED_TOMBSTONE)) {
    nextDeleted.push(RAW_CLEARED_TOMBSTONE);
  }

  const nextRecord: SlotStorageRecord = {
    slotNumber: slotNum,
    slotId,
    rawJson: combinedItems.length > 0 ? JSON.stringify(combinedItems, null, 2) : '',
    overrides: existing?.overrides || {},
    deletedIds: nextDeleted,
    deletedKeys: nextDeleted,
    itemCount: combinedItems.length,
    updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
  };

  const res = await persistRecordEverywhere(nextRecord, nextImageRecords.length > 0 ? 'inject' : 'delete');
  return { ok: res.ok, itemCount: nextRecord.itemCount, offlineSaved: res.offlineSaved };
}

export async function batchRestoreSlotRecords(records: SlotStorageRecord[]): Promise<void> {
  if (!records || records.length === 0) return;

  for (const record of records) {
    bundledBaselineSlots.delete(record.slotNumber);
    slotStoreMemory.set(record.slotNumber, record);
    if ((record.updatedAt || 0) > 1700000000000) {
      adminDeviceOverridesMemory.set(record.slotNumber, record);
    }
    if (typeof window !== 'undefined') {
      try {
        const legacyEnv = {
          rawJson: record.rawJson,
          updatedAt: record.updatedAt,
          itemCount: record.itemCount,
        };
        if (record.rawJson && record.rawJson.trim()) {
          localStorage.setItem(`${SAHEB_LEGACY_SLOT_PREFIX}${record.slotId}`, JSON.stringify(legacyEnv));
        } else {
          localStorage.removeItem(`${SAHEB_LEGACY_SLOT_PREFIX}${record.slotId}`);
        }
      } catch {
        // Ignore quota limits; IndexedDB holds full payload
      }
    }
  }

  if (typeof window !== 'undefined') {
    syncLocalStorageMirror();
    syncAdminOverridesStorage();
  }

  // Batch write to SahebWorldMasterDB
  const masterDb = await openMasterDb();
  if (masterDb) {
    try {
      await new Promise<void>((resolve) => {
        const tx = masterDb.transaction('slots', 'readwrite');
        const store = tx.objectStore('slots');
        for (const rec of records) {
          store.put(rec, String(rec.slotNumber));
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
    } finally {
      masterDb.close();
    }
  }

  // Batch write to legacy IndexedDB (`sahebworld_admin_injector_db` -> `slots`)
  const legacyDb = await openLegacyAdminDb();
  if (legacyDb) {
    try {
      await new Promise<void>((resolve) => {
        const tx = legacyDb.transaction(SAHEB_LEGACY_IDB_STORE, 'readwrite');
        const store = tx.objectStore(SAHEB_LEGACY_IDB_STORE);
        for (const rec of records) {
          if (rec.rawJson && rec.rawJson.trim()) {
            store.put(
              {
                rawJson: rec.rawJson,
                updatedAt: rec.updatedAt,
                itemCount: rec.itemCount,
              },
              rec.slotId
            );
          }
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
    } finally {
      legacyDb.close();
    }
  }

  emitSlotUpdatedEvents('all', 'hydrate');

  // Background Firestore sync without blocking the UI
  const cloudWrites = records.map(async (record) => {
    const overridesJson = JSON.stringify(record.overrides || {});
    const rawJsonSafe = record.rawJson || '';
    const deletedIdsSafe = Array.from(
      new Set([...(record.deletedIds || []), ...(record.deletedKeys || [])])
    ).slice(0, 2000);
    if (
      record.slotNumber >= 1 &&
      record.slotNumber <= 59 &&
      rawJsonSafe.length <= 850_000 &&
      overridesJson.length <= 850_000
    ) {
      await setDoc(doc(db, 'injected_slots', record.slotId), {
        slotNumber: record.slotNumber,
        slotId: record.slotId,
        rawJson: rawJsonSafe,
        overridesJson,
        deletedIds: deletedIdsSafe,
        itemCount: record.itemCount,
        updatedAt: record.updatedAt,
      }).catch(() => {});
    }
    if (rawJsonSafe.length <= 850_000) {
      await setDoc(doc(db, 'saheb_world_public_data', record.slotId), {
        rawJson: rawJsonSafe,
        updatedAt: record.updatedAt,
        itemCount: record.itemCount,
        slotId: record.slotId,
      }).catch(() => {});
    }
  });
  syncPromiseWithTimeout(Promise.allSettled(cloudWrites), 2000).catch(() => {});
}


// ---------------------------------------------------------------------------
// Startup Hydration (`SahebWorldMasterDB`, legacy IDB, Firestore `injected_slots`)
// ---------------------------------------------------------------------------

let hydrationStarted = false;
let firestoreStarted = false;

export async function hydrateSahebMasterStore(): Promise<void> {
  if (typeof window === 'undefined') return;
  let changed = false;

  // 1. Read from SahebWorldMasterDB
  const masterDb = await openMasterDb();
  if (masterDb) {
    try {
      await new Promise<void>((resolve) => {
        const tx = masterDb.transaction('slots', 'readonly');
        const req = tx.objectStore('slots').openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            const val = cursor.value as SlotStorageRecord | undefined;
            if (val && typeof val.slotNumber === 'number') {
              let incomingVal = val;
              if (val.slotNumber === 1) {
                const sanPrabhat = sanitizeSlot1PrabhatRecord(incomingVal);
                if (sanPrabhat.changed) {
                  incomingVal = sanPrabhat.rec;
                  changed = true;
                }
                if (incomingVal.rawJson) {
                  const cleaned = stripDummySlot1FromRawJson(incomingVal.rawJson);
                  if (cleaned.removed > 0) {
                    incomingVal = {
                      ...incomingVal,
                      rawJson: cleaned.rawJson,
                      itemCount: cleaned.itemCount,
                    };
                    changed = true;
                  }
                }
              }
              const existing = slotStoreMemory.get(incomingVal.slotNumber);
              if (existing) {
                const existingIsNewerNonBaseline =
                  !bundledBaselineSlots.has(incomingVal.slotNumber) &&
                  (existing.updatedAt || 0) > (incomingVal.updatedAt || 0);
                slotStoreMemory.set(
                  incomingVal.slotNumber,
                  existingIsNewerNonBaseline
                    ? mergeSlotRecordNonDestructive(incomingVal, existing, { incomingHasAuthoritativeDeletes: true })
                    : mergeSlotRecordNonDestructive(existing, incomingVal, { incomingHasAuthoritativeDeletes: true })
                );
                changed = true;
              } else if (!isLegacyPlaceholderSlotPayload(incomingVal.slotNumber, incomingVal.rawJson)) {
                bundledBaselineSlots.delete(incomingVal.slotNumber);
                slotStoreMemory.set(incomingVal.slotNumber, incomingVal);
                changed = true;
              }
            }
            cursor.continue();
          } else {
            resolve();
          }
        };
        req.onerror = () => resolve();
      });
    } catch {
    } finally {
      masterDb.close();
    }
  }

  // 2. Migrate any older data from legacy IndexedDB (`sahebworld_admin_injector_db`)
  const legacyDb = await openLegacyAdminDb();
  if (legacyDb) {
    try {
      const legacySggsExtra: Record<string, unknown>[] = [];
      await new Promise<void>((resolve) => {
        const tx = legacyDb.transaction(SAHEB_LEGACY_IDB_STORE, 'readonly');
        const req = tx.objectStore(SAHEB_LEGACY_IDB_STORE).openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            const keyStr = String(cursor.key);
            const val = cursor.value as { rawJson?: string; updatedAt?: number; itemCount?: number } | undefined;
            if (val?.rawJson) {
              if (keyStr.startsWith('slot-sggs-')) {
                const chNum = Number(keyStr.replace('slot-sggs-', ''));
                const items = extractRawItemsFromJson(val.rawJson).map((it, idx) => ({
                  ...it,
                  id: it.id || `${keyStr}-migrated-${idx + 1}`,
                  ...(Number.isFinite(chNum) && chNum >= 1 && chNum <= 21 && !it.chapterNum ? { chapterNum: chNum } : {}),
                }));
                legacySggsExtra.push(...items);
              } else {
                const slotNum = resolveSlotNumber(keyStr);
                if (slotNum) {
                  const slotId = SLOT_NUMBER_TO_ID.get(slotNum)!;
                  const existing = slotStoreMemory.get(slotNum);
                  const upd = typeof val.updatedAt === 'number' ? val.updatedAt : Date.now();
                  let candidateRaw = val.rawJson;
                  let candidateCount = val.itemCount || extractRawItemsFromJson(val.rawJson).length;
                  if (slotNum === 1) {
                    const cleaned = stripDummySlot1FromRawJson(candidateRaw);
                    if (cleaned.removed > 0) {
                      candidateRaw = cleaned.rawJson;
                      candidateCount = cleaned.itemCount;
                      changed = true;
                    }
                  }
                  if (candidateRaw && !isLegacyPlaceholderSlotPayload(slotNum, candidateRaw)) {
                    if (existing) {
                      slotStoreMemory.set(
                        slotNum,
                        mergeSlotRecordNonDestructive(existing, {
                          rawJson: candidateRaw,
                          itemCount: candidateCount,
                          updatedAt: upd,
                        })
                      );
                      changed = true;
                    } else {
                      const rec: SlotStorageRecord = {
                        slotNumber: slotNum,
                        slotId,
                        rawJson: candidateRaw,
                        overrides: {},
                        deletedIds: [],
                        itemCount: candidateCount,
                        updatedAt: upd,
                      };
                      slotStoreMemory.set(slotNum, rec);
                      idbPutMasterRecord(rec).catch(() => {});
                      changed = true;
                    }
                  }
                }
              }
            }
            cursor.continue();
          } else {
            resolve();
          }
        };
        req.onerror = () => resolve();
      });

      if (legacySggsExtra.length > 0) {
        mergeLegacySggsIntoSlot8(legacySggsExtra);
        const slot8Rec = slotStoreMemory.get(8);
        if (slot8Rec) await idbPutMasterRecord(slot8Rec);
        changed = true;
      }
    } catch {
    } finally {
      legacyDb.close();
    }
  }

  // Ensure all baseline records are securely cached in master IndexedDB for offline reading
  ensureSlot1BandichhodVandana();
  for (const rec of slotStoreMemory.values()) {
    idbPutMasterRecord(rec).catch(() => {});
  }
  const cleanSlot1Rec = slotStoreMemory.get(1);
  if (cleanSlot1Rec?.rawJson) {
    legacyIdbPut(cleanSlot1Rec.slotId, {
      rawJson: cleanSlot1Rec.rawJson,
      updatedAt: cleanSlot1Rec.updatedAt,
      itemCount: cleanSlot1Rec.itemCount,
    }).catch(() => {});
  }

  if (changed) {
    syncLocalStorageMirror();
    emitSlotUpdatedEvents('all', 'hydrate');
  }
}

export function initFirestoreInjectedSlotsListener(): void {
  if (firestoreStarted || typeof window === 'undefined') return;
  firestoreStarted = true;
  try {
    onSnapshot(
      query(collection(db, 'injected_slots'), limit(100)),
      (snap) => {
        let changed = false;
        const touchedSlots: number[] = [];
        snap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const slotNum = resolveSlotNumber(data.slotNumber ?? data.slotId ?? docSnap.id);
          if (!slotNum) return;
          const slotId = SLOT_NUMBER_TO_ID.get(slotNum)!;
          const serverUpdatedAt = typeof data.updatedAt === 'number' ? data.updatedAt : 0;
          const existing = slotStoreMemory.get(slotNum);
          if (!existing || existing.updatedAt < serverUpdatedAt) {
            let parsedOverrides: Record<string, Record<string, unknown>> = {};
            if (typeof data.overridesJson === 'string' && data.overridesJson.trim()) {
              try {
                const o = JSON.parse(data.overridesJson);
                if (o && typeof o === 'object' && !Array.isArray(o)) {
                  parsedOverrides = o;
                }
              } catch {}
            }
            const remoteDeleted = Array.from(
              new Set([
                ...(Array.isArray(data.deletedIds) ? data.deletedIds.map(String) : []),
                ...(Array.isArray(data.deletedKeys) ? data.deletedKeys.map(String) : []),
              ])
            );
            (async () => {
              let incomingRaw = typeof data.rawJson === 'string' ? data.rawJson : '';
              if (data.isChunked) {
                try {
                  const chunksSnap = await getDocs(collection(db, 'injected_slots', docSnap.id, 'chunks'));
                  const chunkMap: Record<number, string> = {};
                  chunksSnap.docs.forEach((cd) => {
                    const cdata = cd.data();
                    if (typeof cdata.chunkIndex === 'number' && typeof cdata.chunkData === 'string') {
                      chunkMap[cdata.chunkIndex] = cdata.chunkData;
                    }
                  });
                  const total = typeof data.totalChunks === 'number' ? data.totalChunks : Object.keys(chunkMap).length;
                  const assembled: string[] = [];
                  for (let i = 0; i < total; i++) {
                    if (chunkMap[i]) assembled.push(chunkMap[i]);
                  }
                  incomingRaw = assembled.join('');
                } catch (chunkErr) {
                  console.warn('Error reassembling chunked slot in listener:', chunkErr);
                }
              }
              let incomingCount = typeof data.itemCount === 'number' ? data.itemCount : 0;
              if (slotNum === 1 && incomingRaw) {
                const cleaned = stripDummySlot1FromRawJson(incomingRaw);
                incomingRaw = cleaned.rawJson;
                incomingCount = cleaned.itemCount;
                if (
                  !incomingRaw &&
                  existing?.rawJson &&
                  !remoteDeleted.includes(RAW_CLEARED_TOMBSTONE)
                ) {
                  return;
                }
              }
              const nextRec: SlotStorageRecord = existing
                ? mergeSlotRecordNonDestructive(
                    existing,
                    {
                      rawJson: incomingRaw,
                      overrides: parsedOverrides,
                      deletedIds: remoteDeleted,
                      deletedKeys: remoteDeleted,
                      itemCount: incomingCount,
                      updatedAt: serverUpdatedAt || Date.now(),
                    },
                    { incomingHasAuthoritativeDeletes: true }
                  )
                : {
                    slotNumber: slotNum,
                    slotId,
                    rawJson: incomingRaw,
                    overrides: parsedOverrides,
                    deletedIds: remoteDeleted,
                    deletedKeys: remoteDeleted,
                    itemCount: incomingCount,
                    updatedAt: serverUpdatedAt || Date.now(),
                  };
              bundledBaselineSlots.delete(slotNum);
              slotStoreMemory.set(slotNum, nextRec);
              idbPutMasterRecord(nextRec).catch(() => {});
              syncLocalStorageMirror();
              emitSlotUpdatedEvents(slotNum, 'firestore-sync');
            })().catch(() => {});
          }
        });
        if (changed) {
          syncLocalStorageMirror();
          touchedSlots.forEach((sn) => emitSlotUpdatedEvents(sn, 'firestore-sync'));
        }
      },
      (err) => {
        console.warn('Firestore injected_slots listener notice:', err);
      }
    );
  } catch {}
}

// Immediately hydrate synchronous localStorage mirror & start async DB + Firestore sync
if (typeof window !== 'undefined' && !hydrationStarted) {
  hydrationStarted = true;
  hydrateSyncFromLocalStorage();
  hydrateSahebMasterStore().catch(() => {});
  initFirestoreInjectedSlotsListener();
}
