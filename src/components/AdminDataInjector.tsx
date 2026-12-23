import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Upload,
  FileJson,
  ArrowLeft,
  Search,
  Plus,
  Edit2,
  Download,
  BookOpen,
  PenLine,
  Save,
  RotateCcw,
  Sparkles,
  Music,
  Link2,
  Copy,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  ArrowUp,
  ArrowDown,
  Zap,
  Film,
  Image as ImageIcon,
  UploadCloud,
  Check,
  ShieldCheck,
  LogOut,
  Video,
  Cloud,
  Wand2,
  Github,
  KeyRound,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import {
  clearGitHubToken,
  GitHubSyncConfig,
  loadGitHubSyncConfig,
  publishAdminOverridesToGitHub,
  saveGitHubSyncConfig,
} from '../services/githubPublishService';
import { SakhiVideoStudio } from './SakhiVideoStudio';
import { AdminSakhiCardGenerator } from './AdminSakhiCardGenerator';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import {
  ADMIN_GRANTH_SLOTS,
  ADMIN_SLOT_CATEGORIES,
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  AdminGranthSlotDefinition,
  AdminGranthSlotId,
  AdminSlotCategoryId,
  NitnemSectionScopeId,
  NITNEM_SCOPE_META,
  NITNEM_CANONICAL_CHAPTERS,
  SlotStatusInfo,
  clearSlotInjectedItemsKeepingTombstones,
  deduplicateNitnemEasyItems,
  getAllSlotStatuses,
  getCategoryMetaForScope,
  getNitnemCompositeKey,
  getSampleJsonForSlot,
  getScopeFromCategoryId,
  getSlotRawJson,
  hydrateAdminSlotsFromIndexedDB,
  inferNitnemScopeForEntry,
  injectSlotJson,
  matchNitnemChapterStub,
  purgeAllInjectedSlots,
  recoverNitnemSlotData,
  sortItemsAscending,
  validateAdminSlotJson,
} from '../services/adminSlotInjectorStore';
import {
  executeSmartMultiSlotPaste,
  inspectSmartPasteChapterConflicts,
  inspectSmartPasteSlotMismatches,
  SmartPasteChapterConflictInfo,
  SmartPasteSlotMismatchInfo,
} from '../services/smartPasteParser';
import {
  getArchetypeTemplateMeta,
  getNoPasteSourceNote,
  serializeSlotRecordsToSmartPaste,
} from '../services/smartPasteTemplates';
import {
  sanitizeSacredText,
  sanitizePunjabiSacredText,
  sanitizeEnglishSacredText,
  autoCorrectSacredText,
  enforceCollectivePronouns,
  stripSmartPasteTags,
  applySacredFraming,
  devanagariToGurmukhi,
  gurmukhiToDevanagari,
  devanagariToRoman,
} from '../utils/textSanitizer';
import {
  SAHEB_SLOT_UPDATED_EVENT,
  SahebSlotItem,
  SLOT_REGISTRY,
  Slot33SubMode,
  SlotRecordType,
  collectRawItemDeletionTokens,
  computeDeterministicKey,
  formatDeletionTombstoneLabel,
  getRecordTypeForSlot,
  getSlotDeletedKeys,
  getTemplateTypeForSlot,
  isInternalDeletionTombstone,
  restoreDeletedKey,
  strictNumericalCompare,
  purifyCommentaryText,
  ensureSlotBuiltinsLoaded,
  getSlotBuiltinOverrides,
  getSlotDeletedIds,
  getSlotItems,
  resolveCanonicalSlotId,
  restoreBuiltinItem,
  sanitizeRawPayloadTags,
  updateOrDeleteAnyItem,
  pushAllSlotsToFirestore,
  exportAllAdminOverridesJsonString,
  getSlotMediaImages,
  saveSlotMediaImages,
  SlotMediaImageItem,
} from '../utils/sahebDataStore';
import { auth, testFirebaseConnection } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { signInWithGoogleSmart } from '../services/seekerProfileService';
import { pinAudioBlobForOffline, pinAudioForOffline } from '../services/offlineAudioCache';
import {
  DarshanObjectFit,
  DarshanPortraitState,
  getCustomDarshanState,
  publishAdminDarshanPortrait,
  resetAdminDarshanPortrait,
  subscribeToCustomPortraitState,
  updateAdminDarshanObjectFit,
} from '../services/customPortraitStore';
import {
  bulkPublishOfflineGalleryImages,
  subscribeToSacredMedia,
  publishAdminSacredMedia,
  deleteAdminSacredMedia,
  SacredMediaItem,
  SacredMediaType,
} from '../services/sacredMediaService';
import {
  BUNDLED_LOCAL_IMAGES,
  formatOfflineMediaSize,
  mapCloudinaryToLocalAsset,
  saveOfflineMediaFile,
} from '../services/offlineMediaStore';
import { OfflineMediaImage } from './OfflineMediaImage';
import {
  isAdminAuthenticated,
  isAdminInjectorBuildEnabled,
  setAdminAuthenticated,
  isFirebaseAdminVerified,
} from '../services/adminAuth';
import { MiniDuplicateSahebEditor } from './MiniDuplicateSahebEditor';
import { SAKHI_SANGRAH_ANG_METADATA } from '../data/granths/masterGranthIndex';
import { KABIR_SAGAR_BODHS } from '../data/granths/kabirSagar';
import { BIJAK_11_SECTIONS } from '../data/granths/bijakGranth';
import { SGGS_21_CHAPTERS } from '../data/sggsKabirMetadata';
import { loadAllUlatvasiDatabase } from '../data/ulatvasiQuizData';
import { UlatvasiQuestion, UlatvasiRealm } from '../data/ulatvasiMetadata';
import {
  UlatbansiSlot6Item,
  UlatbansiUnifiedManagerEntry,
  ULATBANSI_REALM_TITLES,
  parseSlot6RawToItems,
  compileSlot6ItemsToJson,
  buildAdminUlatbansiManagerList,
  purifyUlatbansiSacredSpelling,
  purifyUlatbansiCommentary,
} from '../services/ulatbansiSlot6Store';
import {
  BackupStatsSummary,
  downloadFullSahebWorldBackup,
  getBackupPreviewCounts,
  resetToBundledBackup,
  restoreFullSahebWorldBackup,
} from '../services/fullBackupRestore';

interface AdminDataInjectorProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  initialSlotId?: AdminGranthSlotId | null;
}

type StatusFilter = 'all' | 'loaded' | 'empty';
type CmsMode = 'easy' | 'raw' | 'sakhi_card' | 'video_studio';

interface EasyHindiItem {
  id?: string;
  order?: number;
  sectionId?: string;
  compositeKey?: string;
  title: string;
  lines: string[];
  bhavarth?: string;
  englishTranslation?: string;
  extra?: Record<string, unknown>;
}

function getNitnemItemScope(item: EasyHindiItem): NitnemSectionScopeId {
  return inferNitnemScopeForEntry({
    id: item.id,
    sectionId: item.sectionId,
    compositeKey: item.compositeKey,
    title: item.title,
    majorCategoryId:
      item.extra && typeof item.extra.majorCategoryId === 'string'
        ? item.extra.majorCategoryId
        : undefined,
  });
}

function getNitnemParentInfo(item: EasyHindiItem): { scope: NitnemSectionScopeId; id: string; hi: string } {
  const scope = getNitnemItemScope(item);
  const meta = getCategoryMetaForScope(scope);
  return { scope, id: meta.categoryId, hi: meta.title.hi };
}

function extractTitleString(rawTitle: unknown, fallbackIndex: number): string {
  if (typeof rawTitle === 'string') {
    return stripSmartPasteTags(rawTitle).trim() || `खंड ${fallbackIndex + 1}`;
  }
  if (rawTitle && typeof rawTitle === 'object' && !Array.isArray(rawTitle)) {
    const t = rawTitle as Record<string, unknown>;
    const candidate = t.hi ?? t.hindi ?? t.pb ?? t.en ?? t.original_text;
    if (typeof candidate === 'string' && candidate.trim()) {
      return stripSmartPasteTags(candidate).trim() || `खंड ${fallbackIndex + 1}`;
    }
  }
  return `खंड ${fallbackIndex + 1}`;
}

function extractLinesArray(item: Record<string, unknown>): string[] {
  if (Array.isArray(item.lines)) {
    return item.lines
      .map((l) => (typeof l === 'string' ? l : l && typeof l === 'object' && 'hi' in (l as Record<string, unknown>) ? String((l as Record<string, unknown>).hi) : String(l ?? '')))
      .map((s) => stripSmartPasteTags(s).trimEnd())
      .filter((s) => s.trim().length > 0);
  }
  if (typeof item.content === 'string') {
    return item.content
      .split('\n')
      .map((l) => stripSmartPasteTags(l))
      .filter((l) => l.trim().length > 0);
  }
  if (item.content && typeof item.content === 'object' && !Array.isArray(item.content)) {
    const c = item.content as Record<string, unknown>;
    const hiText = typeof c.hi === 'string' ? c.hi : typeof c.pb === 'string' ? c.pb : typeof c.en === 'string' ? c.en : '';
    if (hiText.trim()) {
      return hiText
        .split('\n')
        .map((l) => stripSmartPasteTags(l))
        .filter((l) => l.trim().length > 0);
    }
  }
  if (typeof item.moolVani === 'string' && item.moolVani.trim()) {
    return item.moolVani
      .split('\n')
      .map((l) => stripSmartPasteTags(l))
      .filter((l) => l.trim().length > 0);
  }
  if (Array.isArray(item.verses)) {
    const collected: string[] = [];
    for (const v of item.verses) {
      if (typeof v === 'string') {
        collected.push(...v.split('\n').map((l) => stripSmartPasteTags(l)).filter((l) => l.trim().length > 0));
      } else if (v && typeof v === 'object') {
        const vo = v as Record<string, unknown>;
        if (Array.isArray(vo.lines)) {
          collected.push(...vo.lines.map((x) => stripSmartPasteTags(String(x))).filter((l) => l.trim().length > 0));
        } else if (vo.lines && typeof vo.lines === 'object') {
          const vl = vo.lines as Record<string, unknown>;
          if (Array.isArray(vl.hi)) {
            collected.push(...vl.hi.map((x) => stripSmartPasteTags(String(x))).filter((l) => l.trim().length > 0));
          }
        } else if (typeof vo.text === 'string') {
          collected.push(...vo.text.split('\n').map((l) => stripSmartPasteTags(l)).filter((l) => l.trim().length > 0));
        }
      }
    }
    return collected;
  }
  return [];
}

function parseJsonToEasyItems(raw: string): EasyHindiItem[] {
  if (!raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    let arr: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.chapters)) arr = obj.chapters;
      else if (Array.isArray(obj.sections)) arr = obj.sections;
      else if (Array.isArray(obj.items)) arr = obj.items;
    }

    const mapped: EasyHindiItem[] = arr
      .filter((el): el is Record<string, unknown> => Boolean(el && typeof el === 'object'))
      .map((item, idx) => {
        const title = extractTitleString(item.title ?? item.name ?? item.heading, idx);
        const lines = extractLinesArray(item);
        const bhavarthObj =
          item.bhavarth && typeof item.bhavarth === 'object' && !Array.isArray(item.bhavarth)
            ? (item.bhavarth as Record<string, unknown>)
            : null;
        const bhavarth =
          typeof item.bhavarth === 'string'
            ? item.bhavarth
            : bhavarthObj && typeof bhavarthObj.hi === 'string'
            ? bhavarthObj.hi
            : typeof item.meaning === 'string'
            ? item.meaning
            : typeof item.context === 'string'
            ? item.context
            : '';
        const englishTranslation =
          typeof item.englishTranslation === 'string'
            ? item.englishTranslation
            : typeof item.translationEn === 'string'
            ? item.translationEn
            : typeof item.translation === 'string'
            ? item.translation
            : typeof item.englishArth === 'string'
            ? item.englishArth
            : typeof item.englishBhavarth === 'string'
            ? item.englishBhavarth
            : typeof item.englishMeaning === 'string'
            ? item.englishMeaning
            : typeof item.arth === 'string'
            ? item.arth
            : bhavarthObj && typeof bhavarthObj.en === 'string' && bhavarthObj.en.trim() !== bhavarth.trim()
            ? bhavarthObj.en
            : '';
        const orderNum = Number(item.order ?? item.index ?? item.chapterNumber ?? item.number);
        const extra: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(item)) {
          if (
            ![
              'id',
              'order',
              'sectionId',
              'sectionScope',
              'compositeKey',
              'title',
              'lines',
              'content',
              'moolVani',
              'bhavarth',
              'meaning',
              'context',
              'englishTranslation',
              'translationEn',
              'translation',
              'englishArth',
              'englishBhavarth',
              'englishMeaning',
              'arth',
            ].includes(k)
          ) {
            extra[k] = v;
          }
        }
        return {
          id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : undefined,
          ...(Number.isFinite(orderNum) && orderNum >= 0 ? { order: orderNum } : {}),
          sectionId: typeof item.sectionId === 'string' && item.sectionId.trim() ? item.sectionId.trim() : undefined,
          compositeKey:
            typeof item.compositeKey === 'string' && item.compositeKey.trim()
              ? item.compositeKey.trim()
              : undefined,
          title,
          lines,
          bhavarth: stripSmartPasteTags(bhavarth).trim() || undefined,
          englishTranslation: stripSmartPasteTags(englishTranslation).trim() || undefined,
          extra: Object.keys(extra).length > 0 ? extra : undefined,
        };
      });
    return sortItemsAscending(mapped);
  } catch {
    return [];
  }
}

function compileEasyItemsToJson(items: EasyHindiItem[], slotId?: AdminGranthSlotId): string {
  const orderedItems = sortItemsAscending(items);
  const normalized = orderedItems.map((it) => {
    const cleanTitle = sanitizeSacredText(stripSmartPasteTags(it.title)).trim();
    const cleanLines = it.lines
      .map((l) => sanitizeSacredText(stripSmartPasteTags(l)).trim())
      .filter(Boolean);
    const cleanBhavarth = it.bhavarth ? sanitizeSacredText(stripSmartPasteTags(it.bhavarth)).trim() : '';
    const cleanEnglish = it.englishTranslation?.trim()
      ? sanitizeEnglishSacredText(stripSmartPasteTags(it.englishTranslation).trim())
      : '';

    const isNitnem = slotId === 'slot-1-nitnem';
    const scope = isNitnem ? getNitnemItemScope({ ...it, title: cleanTitle }) : undefined;
    const compositeKey = isNitnem && scope ? getNitnemCompositeKey(scope, cleanTitle) : it.compositeKey;

    return {
      ...(it.id ? { id: it.id } : {}),
      ...(typeof it.order === 'number' && Number.isFinite(it.order) ? { order: it.order } : {}),
      ...(scope ? { sectionId: scope } : it.sectionId ? { sectionId: it.sectionId } : {}),
      ...(compositeKey ? { compositeKey } : {}),
      title: cleanTitle,
      lines: cleanLines,
      ...(cleanBhavarth ? { bhavarth: cleanBhavarth } : {}),
      ...(cleanEnglish ? { englishTranslation: cleanEnglish } : {}),
      ...(it.extra || {}),
    };
  });
  return JSON.stringify(normalized, null, 2);
}

interface SggsEasyItem {
  id?: string;
  chapterNum: number;
  ang: number;
  titleHi: string;
  titlePb: string;
  titleEn: string;
  moolGurmukhi: string[];
  moolDevanagari: string[];
  moolRoman: string[];
  shabdarthLines: string;
  bhavarthHi: string;
  bhavarthPb: string;
  bhavarthEn: string;
  chintanHi: string;
  chintanPb: string;
  chintanEn: string;
  acharanaHi: string;
  acharanaPb: string;
  acharanaEn: string;
  samarpanHi: string;
  samarpanPb: string;
  samarpanEn: string;
  sggsReference?: string;
  extra?: Record<string, unknown>;
}

function getSggsChapterFromSlotId(slotId: AdminGranthSlotId, activeSggsChapterNum = 1): number {
  if (typeof slotId === 'string' && slotId.startsWith('slot-sggs-')) {
    const n = Number(slotId.replace('slot-sggs-', ''));
    if (n >= 1 && n <= 21) return n;
  }
  return activeSggsChapterNum >= 1 && activeSggsChapterNum <= 21 ? activeSggsChapterNum : 1;
}

function toCleanLinesArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .map((x) => (typeof x === 'string' ? x : String(x ?? '')))
      .flatMap((s) => s.split('\n'))
      .map((s) => stripSmartPasteTags(s).trim())
      .filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split('\n')
      .map((s) => stripSmartPasteTags(s).trim())
      .filter(Boolean);
  }
  return [];
}

function readLocTriple(val: unknown): { hi: string; pb: string; en: string } {
  if (typeof val === 'string') {
    return { hi: stripSmartPasteTags(val).trim(), pb: '', en: '' };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const o = val as Record<string, unknown>;
    return {
      hi: stripSmartPasteTags(String(o.hi ?? o.hindi ?? '')).trim(),
      pb: stripSmartPasteTags(String(o.pb ?? o.pa ?? o.punjabi ?? '')).trim(),
      en: stripSmartPasteTags(String(o.en ?? o.english ?? '')).trim(),
    };
  }
  return { hi: '', pb: '', en: '' };
}

function parseSggsJsonToItems(
  raw: string,
  slotId: AdminGranthSlotId,
  activeSggsChapterNum = 1
): SggsEasyItem[] {
  if (!raw.trim()) return [];
  const defaultChNum = getSggsChapterFromSlotId(slotId, activeSggsChapterNum);
  const defaultMeta = SGGS_21_CHAPTERS.find((c) => c.number === defaultChNum) || SGGS_21_CHAPTERS[0];
  try {
    const parsed = JSON.parse(raw);
    let arr: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.verses)) arr = obj.verses;
      else if (Array.isArray(obj.chapters)) arr = obj.chapters;
      else if (Array.isArray(obj.items)) arr = obj.items;
    }

    return arr
      .filter((el): el is Record<string, unknown> => Boolean(el && typeof el === 'object'))
      .map((item, idx) => {
        const titleLoc = readLocTriple(item.title ?? item.name ?? item.heading);
        const moolGurmukhi = toCleanLinesArray(item.moolGurmukhi ?? item.gurmukhiLines);
        const rawLines = extractLinesArray(item);
        const moolDevanagari = toCleanLinesArray(item.moolDevanagari ?? item.devanagariLines);
        const moolRoman = toCleanLinesArray(item.moolRoman ?? item.romanLines);

        const finalDev = moolDevanagari.length > 0 ? moolDevanagari : rawLines;
        const bhLoc = readLocTriple(item.bhavarth ?? item.context ?? item.meaning);
        const chLoc = readLocTriple(item.chintan ?? item.contemplation);
        const acLoc = readLocTriple(item.acharana ?? item.practicalApplication);
        const smLoc = readLocTriple(item.samarpan ?? item.samarpanPrayer);

        const shabdarthLines = Array.isArray(item.shabdarth)
          ? item.shabdarth
              .map((sh) => {
                if (typeof sh === 'string') return sh;
                if (sh && typeof sh === 'object') {
                  const sObj = sh as Record<string, unknown>;
                  const w = String(sObj.word ?? '').trim();
                  const m = readLocTriple(sObj.meaning ?? sObj.arth);
                  if (!w) return '';
                  if (m.pb && m.en) return `${w} : ${m.hi} | ${m.pb} | ${m.en}`;
                  return `${w} : ${m.hi || m.pb || m.en}`;
                }
                return '';
              })
              .filter(Boolean)
              .join('\n')
          : '';

        const parsedAng = Number(item.ang);
        const parsedCh = Number(item.chapterNum);
        const extra: Record<string, unknown> = {};
        const handledKeys = new Set([
          'id',
          'chapterNum',
          'ang',
          'title',
          'moolGurmukhi',
          'moolDevanagari',
          'moolRoman',
          'lines',
          'shabdarth',
          'bhavarth',
          'englishTranslation',
          'chintan',
          'acharana',
          'samarpan',
          'sggsReference',
        ]);
        for (const [k, v] of Object.entries(item)) {
          if (!handledKeys.has(k)) extra[k] = v;
        }

        return {
          id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : undefined,
          chapterNum: Number.isFinite(parsedCh) && parsedCh >= 1 && parsedCh <= 21 ? parsedCh : defaultChNum,
          ang: Number.isFinite(parsedAng) && parsedAng > 0 ? parsedAng : defaultMeta.angStart,
          titleHi: titleLoc.hi || `${defaultMeta.title.hi} • पद ${idx + 1}`,
          titlePb: titleLoc.pb || '',
          titleEn: titleLoc.en || '',
          moolGurmukhi,
          moolDevanagari: finalDev,
          moolRoman,
          shabdarthLines,
          bhavarthHi: bhLoc.hi,
          bhavarthPb: bhLoc.pb,
          bhavarthEn:
            bhLoc.en ||
            (typeof item.englishTranslation === 'string' ? item.englishTranslation.trim() : ''),
          chintanHi: chLoc.hi,
          chintanPb: chLoc.pb,
          chintanEn: chLoc.en,
          acharanaHi: acLoc.hi,
          acharanaPb: acLoc.pb,
          acharanaEn: acLoc.en,
          samarpanHi: smLoc.hi,
          samarpanPb: smLoc.pb,
          samarpanEn: smLoc.en,
          sggsReference: typeof item.sggsReference === 'string' ? item.sggsReference : undefined,
          extra: Object.keys(extra).length > 0 ? extra : undefined,
        };
      });
  } catch {
    return [];
  }
}

function compileSggsItemsToJson(
  items: SggsEasyItem[],
  slotId: AdminGranthSlotId,
  activeSggsChapterNum = 1
): string {
  const defaultCh = getSggsChapterFromSlotId(slotId, activeSggsChapterNum);
  const normalized = items.map((it) => {
    const chNum = it.chapterNum >= 1 && it.chapterNum <= 21 ? it.chapterNum : defaultCh;
    const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === chNum) || SGGS_21_CHAPTERS[0];

    // Preserve verbatim scripture lines cleanly without collective pronoun changes
    const devLines = it.moolDevanagari.map((l) => stripSmartPasteTags(l).trim()).filter(Boolean);
    const gurLines =
      it.moolGurmukhi.map((l) => stripSmartPasteTags(l).trim()).filter(Boolean).length > 0
        ? it.moolGurmukhi.map((l) => stripSmartPasteTags(l).trim()).filter(Boolean)
        : devLines.map((l) => devanagariToGurmukhi(l));
    const finalDevLines =
      devLines.length > 0 ? devLines : gurLines.map((l) => gurmukhiToDevanagari(l));
    const romanLines =
      it.moolRoman.map((l) => stripSmartPasteTags(l).trim()).filter(Boolean).length > 0
        ? it.moolRoman.map((l) => stripSmartPasteTags(l).trim()).filter(Boolean)
        : finalDevLines.map((l) => devanagariToRoman(l));

    const cleanHiCommentary = (txt: string) => {
      const clean = stripSmartPasteTags(txt).trim();
      return clean ? enforceCollectivePronouns(autoCorrectSacredText(clean), 'hi') : '';
    };
    const cleanPbCommentary = (txt: string) => {
      const cleanedTxt = stripSmartPasteTags(txt).trim();
      const base = cleanedTxt ? sanitizePunjabiSacredText(cleanedTxt) : '';
      return base ? enforceCollectivePronouns(base, 'pb') : '';
    };
    const cleanEnCommentary = (txt: string) => {
      const clean = stripSmartPasteTags(txt).trim();
      return clean ? enforceCollectivePronouns(sanitizeEnglishSacredText(clean), 'en') : '';
    };

    const bhHi = cleanHiCommentary(it.bhavarthHi);
    const chHi = cleanHiCommentary(it.chintanHi);
    const acHi = cleanHiCommentary(it.acharanaHi);
    const smHi = cleanHiCommentary(it.samarpanHi);

    const parsedShabdarth = it.shabdarthLines
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx <= 0) return null;
        const word = line.slice(0, colonIdx).trim();
        const rest = line.slice(colonIdx + 1).trim();
        const segs = rest.split('|').map((s) => s.trim());
        const mHi = cleanHiCommentary(segs[0] || '');
        const mPb = cleanPbCommentary(segs[1] || '');
        const mEn = cleanEnCommentary(segs[2] || '');
        if (!word || (!mHi && !mPb && !mEn)) return null;
        return {
          word,
          meaning: {
            hi: mHi,
            pb: mPb,
            en: mEn,
          },
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const titleHi = autoCorrectSacredText(it.titleHi.trim());
    const titlePb = sanitizePunjabiSacredText(it.titlePb.trim() || devanagariToGurmukhi(titleHi));
    const titleEn = sanitizeEnglishSacredText(it.titleEn.trim() || `${chMeta.title.en}`);

    return {
      ...(it.id ? { id: it.id } : {}),
      chapterNum: chNum,
      ang: it.ang > 0 ? it.ang : chMeta.angStart,
      title: {
        hi: titleHi,
        pb: titlePb,
        en: titleEn,
      },
      moolGurmukhi: gurLines,
      moolDevanagari: finalDevLines,
      moolRoman: romanLines,
      ...(parsedShabdarth.length > 0 ? { shabdarth: parsedShabdarth } : {}),
      ...(bhHi || it.bhavarthPb.trim() || it.bhavarthEn.trim()
        ? {
            bhavarth: {
              hi: bhHi,
              pb: cleanPbCommentary(it.bhavarthPb),
              en: cleanEnCommentary(it.bhavarthEn),
            },
          }
        : {}),
      ...(chHi || it.chintanPb.trim() || it.chintanEn.trim()
        ? {
            chintan: {
              hi: chHi,
              pb: cleanPbCommentary(it.chintanPb),
              en: cleanEnCommentary(it.chintanEn),
            },
          }
        : {}),
      ...(acHi || it.acharanaPb.trim() || it.acharanaEn.trim()
        ? {
            acharana: {
              hi: acHi,
              pb: cleanPbCommentary(it.acharanaPb),
              en: cleanEnCommentary(it.acharanaEn),
            },
          }
        : {}),
      ...(smHi || it.samarpanPb.trim() || it.samarpanEn.trim()
        ? {
            samarpan: {
              hi: smHi,
              pb: cleanPbCommentary(it.samarpanPb),
              en: cleanEnCommentary(it.samarpanEn),
            },
          }
        : {}),
      ...(it.sggsReference ? { sggsReference: it.sggsReference } : {}),
      ...(it.extra || {}),
    };
  });
  return JSON.stringify(normalized, null, 2);
}

export const AdminDataInjector: React.FC<AdminDataInjectorProps> = ({
  isOpen,
  onClose,
  language: propLanguage = 'hi',
  initialSlotId = null,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const { language: ctxLanguage, setLanguage: setAppLanguage } = useLanguage();
  const language: Language = ctxLanguage || propLanguage || 'hi';

  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminAuthenticated());
  const [selectedSlotId, setSelectedSlotId] = useState<AdminGranthSlotId>('slot-1-nitnem');
  const [selectedCategory, setSelectedCategory] = useState<'all' | AdminSlotCategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [nitnemSectionFilter, setNitnemSectionFilter] = useState<string>('all');

  // Default Mode = 'easy' (आसान हिंदी लेखन मोड)
  const [cmsMode, setCmsMode] = useState<CmsMode>('easy');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [itemsList, setItemsList] = useState<EasyHindiItem[]>([]);
  const [selectedSggsChapterNum, setSelectedSggsChapterNum] = useState<number>(1);
  const [unifiedSlotItems, setUnifiedSlotItems] = useState<SahebSlotItem[]>([]);
  const [slotOverrides, setSlotOverrides] = useState<Record<string, Record<string, unknown>>>({});
  const [slotDeletedIds, setSlotDeletedIds] = useState<string[]>([]);
  const [slotDeletedKeys, setSlotDeletedKeys] = useState<string[]>([]);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'Bundled' | 'Edited' | 'Local'>('all');
  const [slotRecordTypeFilter, setSlotRecordTypeFilter] = useState<'all' | SlotRecordType>('all');
  const [showDeletedDrawer, setShowDeletedDrawer] = useState<boolean>(false);
  const [editingOriginalKey, setEditingOriginalKey] = useState<string | null>(null);
  const [editingOriginalSlot, setEditingOriginalSlot] = useState<number | null>(null);
  const [itemSearchQuery, setItemSearchQuery] = useState<string>('');
  const [visibleUnifiedCount, setVisibleUnifiedCount] = useState<number>(40);

  // Offline Multi-Image Device Upload & Gallery Publisher State
  const [isAnalyzingBulk, setIsAnalyzingBulk] = useState<boolean>(false);
  const [bulkAnalysisProgress, setBulkAnalysisProgress] = useState<string>('');
  const [bulkSuccessMessage, setBulkSuccessMessage] = useState<string | null>(null);
  const [bulkErrorMessage, setBulkErrorMessage] = useState<string | null>(null);
  const [bulkScannedItems, setBulkScannedItems] = useState<
    Array<{ url: string; titleHi: string; descriptionHi: string; category: string; tags: string[] }>
  >([]);
  const [isBulkCardExpanded, setIsBulkCardExpanded] = useState<boolean>(true);
  const [selectedBulkBundledUrls, setSelectedBulkBundledUrls] = useState<string[]>([]);

  const handleOfflineMultiFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setBulkErrorMessage(null);
    setBulkSuccessMessage(null);
    setIsAnalyzingBulk(true);
    setBulkAnalysisProgress(`${files.length} छवियों को ऑफ़लाइन स्टोरेज (IndexedDB) में सहेजा जा रहा है...`);

    try {
      const preparedEntries = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        setBulkAnalysisProgress(`छवि ${i + 1} / ${files.length} संपीड़ित एवं सुरक्षित हो रही है...`);
        const saved = await saveOfflineMediaFile(f, 'image');
        const cleanName = f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        preparedEntries.push({
          url: saved.mediaUrl,
          titleHi: cleanName || `सतगुरु कबीर साहेब पावन दर्शन ${i + 1}`,
          descriptionHi: `फ़ोन/डिवाइस से ऑफ़लाइन सुरक्षित की गई पावन छवि (${formatOfflineMediaSize(saved.sizeBytes)})`,
          category: 'दिव्य दर्शन',
          tags: ['darshan', 'teerth', 'wallpaper'],
        });
      }

      const publishResult = await bulkPublishOfflineGalleryImages(preparedEntries);
      setBulkScannedItems(
        publishResult.items.map((it) => ({
          url: it.mediaUrl,
          titleHi: it.title,
          descriptionHi: it.description || '',
          category: it.category || 'दिव्य दर्शन',
          tags: it.tags || [],
        }))
      );

      if (publishResult.addedCount > 0) {
        setBulkSuccessMessage(
          `✓ ${publishResult.addedCount} छवियाँ ऑफ़लाइन IndexedDB (sahebworld_offline_media_db) में सुरक्षित होकर दर्शन गैलरी में लाइव हो गईं!`
        );
        getBackupPreviewCounts().then(setBackupStats).catch(() => {});
      } else {
        setBulkErrorMessage('कोई नई छवि नहीं जोड़ी जा सकी।');
      }
    } catch (err: any) {
      setBulkErrorMessage(err?.message || 'छवियां ऑफ़लाइन सहेजने में त्रुटि हुई।');
    } finally {
      setIsAnalyzingBulk(false);
      setBulkAnalysisProgress('');
    }
  };

  const handlePublishSelectedBundledImages = async () => {
    if (selectedBulkBundledUrls.length === 0) return;
    setBulkErrorMessage(null);
    setBulkSuccessMessage(null);
    setIsAnalyzingBulk(true);
    try {
      const entries = selectedBulkBundledUrls.map((url) => {
        const meta = BUNDLED_LOCAL_IMAGES.find((b) => b.url === url);
        return {
          url,
          titleHi: meta?.title.hi || 'सतगुरु कबीर साहेब पावन दर्शन',
          titlePb: meta?.title.pb || '',
          titleEn: meta?.title.en || '',
          descriptionHi: meta?.category || 'बंडल की गई ऑफ़लाइन पावन छवि',
          category: 'दिव्य दर्शन',
          tags: ['darshan', 'teerth', 'wallpaper'],
        };
      });
      const publishResult = await bulkPublishOfflineGalleryImages(entries);
      setBulkScannedItems(
        publishResult.items.map((it) => ({
          url: it.mediaUrl,
          titleHi: it.title,
          descriptionHi: it.description || '',
          category: it.category || 'दिव्य दर्शन',
          tags: it.tags || [],
        }))
      );
      if (publishResult.addedCount > 0) {
        setBulkSuccessMessage(`✓ ${publishResult.addedCount} बंडल्ड लोकल छवियाँ गैलरी में जोड़ी गईं!`);
        setSelectedBulkBundledUrls([]);
        getBackupPreviewCounts().then(setBackupStats).catch(() => {});
      } else if (publishResult.skippedDuplicateCount > 0) {
        setBulkSuccessMessage(`सभी ${publishResult.skippedDuplicateCount} छवियाँ पहले से गैलरी में मौजूद हैं।`);
      }
    } catch (err: any) {
      setBulkErrorMessage(err?.message || 'लोकल छवि जोड़ने में त्रुटि हुई।');
    } finally {
      setIsAnalyzingBulk(false);
    }
  };

  // Direct Easy Hindi Form State
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [editingBuiltinSource, setEditingBuiltinSource] = useState<boolean>(false);
  const [editingRawOrder, setEditingRawOrder] = useState<number | undefined>(undefined);
  const [nitnemFormSectionScope, setNitnemFormSectionScope] = useState<NitnemSectionScopeId>('prabhat');
  const [nitnemSelectedStubId, setNitnemSelectedStubId] = useState<string>('');
  const [sectionTitleInput, setSectionTitleInput] = useState<string>('');
  const [sectionLinesInput, setSectionLinesInput] = useState<string>('');
  const [sectionBhavarthInput, setSectionBhavarthInput] = useState<string>('');
  const [sectionEnglishInput, setSectionEnglishInput] = useState<string>('');

  // Dedicated SGGS 3-in-1 Moolvani + 5-Stage Commentary Form State
  const [sggsItemsList, setSggsItemsList] = useState<SggsEasyItem[]>([]);
  const [sggsAngInput, setSggsAngInput] = useState<string>('91');
  const [sggsTitlePbInput, setSggsTitlePbInput] = useState<string>('');
  const [sggsTitleEnInput, setSggsTitleEnInput] = useState<string>('');
  const [sggsGurmukhiInput, setSggsGurmukhiInput] = useState<string>('');
  const [sggsRomanInput, setSggsRomanInput] = useState<string>('');
  const [sggsShabdarthInput, setSggsShabdarthInput] = useState<string>('');
  const [sggsBhavarthPbInput, setSggsBhavarthPbInput] = useState<string>('');
  const [sggsChintanHiInput, setSggsChintanHiInput] = useState<string>('');
  const [sggsChintanPbInput, setSggsChintanPbInput] = useState<string>('');
  const [sggsChintanEnInput, setSggsChintanEnInput] = useState<string>('');
  const [sggsAcharanaHiInput, setSggsAcharanaHiInput] = useState<string>('');
  const [sggsAcharanaPbInput, setSggsAcharanaPbInput] = useState<string>('');
  const [sggsAcharanaEnInput, setSggsAcharanaEnInput] = useState<string>('');
  const [sggsSamarpanHiInput, setSggsSamarpanHiInput] = useState<string>('');
  const [sggsSamarpanPbInput, setSggsSamarpanPbInput] = useState<string>('');
  const [sggsSamarpanEnInput, setSggsSamarpanEnInput] = useState<string>('');

  // Dedicated Slot #6 Ulatbansi 250+ Manager State
  const [ulatbansiBase250, setUlatbansiBase250] = useState<UlatvasiQuestion[]>([]);
  const [ulatbansiOverridesList, setUlatbansiOverridesList] = useState<UlatbansiSlot6Item[]>([]);
  const [isLoadingUlatbansiBase, setIsLoadingUlatbansiBase] = useState<boolean>(false);
  const [ulatbansiRealmFilter, setUlatbansiRealmFilter] = useState<'all' | UlatvasiRealm | 'customized'>('all');
  const [ulatbansiItemSearch, setUlatbansiItemSearch] = useState<string>('');
  const [ulatbansiVisibleCount, setUlatbansiVisibleCount] = useState<number>(30);
  const [ubShowTrilingual, setUbShowTrilingual] = useState<boolean>(false);
  const [ubRealmInput, setUbRealmInput] = useState<UlatvasiRealm>('kautuhal');
  const [ubNumberInput, setUbNumberInput] = useState<string>('251');
  const [ubTitlePbInput, setUbTitlePbInput] = useState<string>('');
  const [ubTitleEnInput, setUbTitleEnInput] = useState<string>('');
  const [ubVersePbInput, setUbVersePbInput] = useState<string>('');
  const [ubVerseEnInput, setUbVerseEnInput] = useState<string>('');
  const [ubOutwardHiInput, setUbOutwardHiInput] = useState<string>('');
  const [ubOutwardPbInput, setUbOutwardPbInput] = useState<string>('');
  const [ubOutwardEnInput, setUbOutwardEnInput] = useState<string>('');
  const [ubInwardPbInput, setUbInwardPbInput] = useState<string>('');
  const [ubInwardEnInput, setUbInwardEnInput] = useState<string>('');
  const [ubSadhanaHiInput, setUbSadhanaHiInput] = useState<string>('');
  const [ubSadhanaPbInput, setUbSadhanaPbInput] = useState<string>('');
  const [ubSadhanaEnInput, setUbSadhanaEnInput] = useState<string>('');

  const [sectionAudioUrlInput, setSectionAudioUrlInput] = useState<string>('');
  const [sectionAudioArtistInput, setSectionAudioArtistInput] = useState<string>('पूज्य पंथ श्री हुजूर आचार्य श्री');
  const [sectionAudioDurationInput, setSectionAudioDurationInput] = useState<string>('05:00');
  const [sectionAudioCategoryInput, setSectionAudioCategoryInput] = useState<'satsang' | 'granth' | 'bhajan'>('satsang');
  const [isPinningSlotAudio, setIsPinningSlotAudio] = useState<boolean>(false);

  // Slot Format Guide & Copy Template state
  const [showSlotFormatGuide, setShowSlotFormatGuide] = useState<boolean>(false);
  const [templateCopiedFeedback, setTemplateCopiedFeedback] = useState<boolean>(false);

  // Bijak 11-section & 5-stage editor state (slot-3-bijak)
  const [bijakSectionIdInput, setBijakSectionIdInput] = useState<string>('bijak-sec-1');
  const [bijakShabdarthInput, setBijakShabdarthInput] = useState<string>('');
  const [bijakChintanInput, setBijakChintanInput] = useState<string>('');
  const [bijakAcharanaInput, setBijakAcharanaInput] = useState<string>('');
  const [bijakSamarpanInput, setBijakSamarpanInput] = useState<string>('');

  // Sakhi Sangrah 60 Traditional Angas selector state (slot-2-sakhi)
  const [sakhiAngIdInput, setSakhiAngIdInput] = useState<string>('ang-1');
  const [sakhiAngSearchQuery, setSakhiAngSearchQuery] = useState<string>('');

  // Kabir Sagar 42-chapter & Satsang Samvad dialogue builder state (slot-5-kabir-sagar)
  const [ksSectionIdInput, setKsSectionIdInput] = useState<string>('ks-bodh-1');
  const [ksSectionSearchQuery, setKsSectionSearchQuery] = useState<string>('');
  const [ksPrasangInput, setKsPrasangInput] = useState<string>('');
  const [ksDialoguesInput, setKsDialoguesInput] = useState<
    Array<{ role: 'seeker' | 'satguru'; speakerHi: string; textHi: string; embeddedVerseHi: string }>
  >([
    {
      role: 'seeker',
      speakerHi: 'धनी धर्मदास साहेब (जिज्ञासा)',
      textHi: '',
      embeddedVerseHi: '',
    },
    {
      role: 'satguru',
      speakerHi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)',
      textHi: '',
      embeddedVerseHi: '',
    },
  ]);
  const [ksSaralBhavarthPbInput, setKsSaralBhavarthPbInput] = useState<string>('');
  const [ksDeepInsightInput, setKsDeepInsightInput] = useState<string>('');
  const [ksDailyDisciplineInput, setKsDailyDisciplineInput] = useState<string>('');

  const [slotStatuses, setSlotStatuses] = useState<Record<AdminGranthSlotId, SlotStatusInfo>>(() =>
    getAllSlotStatuses()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sanitizeFeedback, setSanitizeFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showPurgeConfirm, setShowPurgeConfirm] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showSmartPasteBox, setShowSmartPasteBox] = useState<boolean>(false);
  const [smartPasteInput, setSmartPasteInput] = useState<string>('');
  const [isSmartSaving, setIsSmartSaving] = useState<boolean>(false);
  const [slot33SubMode, setSlot33SubMode] = useState<Slot33SubMode>('sakhi_11step');
  const [smartPasteMismatchInfo, setSmartPasteMismatchInfo] = useState<SmartPasteSlotMismatchInfo | null>(null);
  const [smartPasteConflictInfo, setSmartPasteConflictInfo] = useState<SmartPasteChapterConflictInfo | null>(null);
  const [overwriteExistingChapter, setOverwriteExistingChapter] = useState<boolean>(false);
  const [injectorViewMode, setInjectorViewMode] = useState<'mini_editor' | 'classic_tools'>('mini_editor');
  const [blankTemplateCopiedFeedback, setBlankTemplateCopiedFeedback] = useState<boolean>(false);
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState<boolean>(false);
  const [backupStats, setBackupStats] = useState<BackupStatsSummary | null>(null);
  const [isPushingCloud, setIsPushingCloud] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<string | null>(null);

  // GitHub Direct-Publish (Permanent APK Sync) state
  const [githubConfig, setGithubConfig] = useState<GitHubSyncConfig>(() => loadGitHubSyncConfig());
  const [isGitHubPanelExpanded, setIsGitHubPanelExpanded] = useState<boolean>(false);
  const [isPublishingGitHub, setIsPublishingGitHub] = useState<boolean>(false);
  const [githubPublishBanner, setGithubPublishBanner] = useState<{
    type: 'success' | 'error';
    text: string;
    commitUrl?: string;
  } | null>(null);
  const [githubTokenNotice, setGithubTokenNotice] = useState<string | null>(null);

  // Offline Media & Local Asset Manager state for Slot #14 / visual slots
  const [slotMediaImages, setSlotMediaImages] = useState<SlotMediaImageItem[]>([]);
  const [newMediaUrl, setNewMediaUrl] = useState<string>('');
  const [newMediaTitleHi, setNewMediaTitleHi] = useState<string>('');
  const [newMediaTitlePb, setNewMediaTitlePb] = useState<string>('');
  const [newMediaTitleEn, setNewMediaTitleEn] = useState<string>('');
  const [newMediaSubtitle, setNewMediaSubtitle] = useState<string>('');
  const [editingMediaIndex, setEditingMediaIndex] = useState<number | null>(null);
  const [isUploadingMediaFile, setIsUploadingMediaFile] = useState<boolean>(false);
  const [showBundledPicker, setShowBundledPicker] = useState<boolean>(false);
  const [showOfflineMediaPanelForSlot, setShowOfflineMediaPanelForSlot] = useState<boolean>(false);

  useEffect(() => {
    try {
      const imgs = getSlotMediaImages(selectedSlotId);
      setSlotMediaImages(imgs);
    } catch {
      setSlotMediaImages([]);
    }
    setEditingMediaIndex(null);
    setNewMediaUrl('');
    setNewMediaTitleHi('');
    setNewMediaTitlePb('');
    setNewMediaTitleEn('');
    setNewMediaSubtitle('');
    setShowOfflineMediaPanelForSlot(false);
  }, [selectedSlotId]);

  const handleUploadOfflineMediaToManager = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingMediaFile(true);
    setActionError(null);
    try {
      const saved = await saveOfflineMediaFile(file);
      setNewMediaUrl(saved.mediaUrl);
      if (!newMediaTitleHi.trim()) {
        const cleanBase = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (cleanBase) {
          setNewMediaTitleHi(sanitizeSacredText(cleanBase));
          if (!newMediaTitlePb.trim()) setNewMediaTitlePb(devanagariToGurmukhi(sanitizeSacredText(cleanBase)));
          if (!newMediaTitleEn.trim()) setNewMediaTitleEn(cleanBase);
        }
      }
      setToastMessage(
        `✓ फ़ाइल "${file.name}" (${formatOfflineMediaSize(saved.sizeBytes)}) ऑफ़लाइन IndexedDB में सेव हुई — अब सूची में जोड़ें!`
      );
      window.setTimeout(() => setToastMessage(null), 3500);
    } catch (err: any) {
      setActionError(err?.message || 'फ़ाइल ऑफ़लाइन सेव करने में त्रुटि हुई।');
    } finally {
      setIsUploadingMediaFile(false);
    }
  };

  const handleSaveMediaImage = () => {
    const cleanUrl = mapCloudinaryToLocalAsset(newMediaUrl.trim());
    if (!cleanUrl) return;
    const titleHi = newMediaTitleHi.trim() || 'दिव्य दर्शन पावन स्वरूप';
    const titlePb = newMediaTitlePb.trim() || devanagariToGurmukhi(titleHi);
    const titleEn = newMediaTitleEn.trim() || 'Divine Sacred Darshan Portrait';
    const subTrimmed = newMediaSubtitle.trim();

    let nextList: SlotMediaImageItem[];
    if (editingMediaIndex !== null && slotMediaImages[editingMediaIndex]) {
      nextList = slotMediaImages.map((it, idx) =>
        idx === editingMediaIndex
          ? {
              ...it,
              imageUrl: cleanUrl,
              title: { hi: titleHi, pb: titlePb, en: titleEn },
              ...(subTrimmed ? { subtitle: { hi: subTrimmed, pb: devanagariToGurmukhi(subTrimmed), en: subTrimmed } } : {}),
            }
          : it
      );
    } else {
      const newItem: SlotMediaImageItem = {
        id: crypto.randomUUID(),
        mediaType: 'image',
        imageUrl: cleanUrl,
        title: { hi: titleHi, pb: titlePb, en: titleEn },
        ...(subTrimmed ? { subtitle: { hi: subTrimmed, pb: devanagariToGurmukhi(subTrimmed), en: subTrimmed } } : {}),
        order: slotMediaImages.length + 1,
      };
      nextList = [...slotMediaImages, newItem];
    }

    setSlotMediaImages(nextList);
    saveSlotMediaImages(selectedSlotId, nextList);
    setEditingMediaIndex(null);
    setNewMediaUrl('');
    setNewMediaTitleHi('');
    setNewMediaTitlePb('');
    setNewMediaTitleEn('');
    setNewMediaSubtitle('');
    setToastMessage('✓ ऑफ़लाइन मीडिया छवि सहेजी गई!');
    window.setTimeout(() => setToastMessage(null), 2500);
    refreshStatuses();
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
  };

  const handleEditMediaImage = (index: number) => {
    const target = slotMediaImages[index];
    if (!target) return;
    setEditingMediaIndex(index);
    setNewMediaUrl(target.imageUrl);
    setNewMediaTitleHi(target.title.hi || '');
    setNewMediaTitlePb(target.title.pb || '');
    setNewMediaTitleEn(target.title.en || '');
    setNewMediaSubtitle(target.subtitle?.hi || '');
  };

  const handleRemoveMediaImage = (index: number) => {
    const nextList = slotMediaImages.filter((_, i) => i !== index);
    nextList.forEach((it, idx) => { it.order = idx + 1; });
    if (editingMediaIndex === index) setEditingMediaIndex(null);
    setSlotMediaImages(nextList);
    saveSlotMediaImages(selectedSlotId, nextList);
    setToastMessage('✓ छवि हटाई गई!');
    window.setTimeout(() => setToastMessage(null), 2500);
    refreshStatuses();
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
  };

  const handleMoveMediaImage = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= slotMediaImages.length) return;
    const nextList = [...slotMediaImages];
    const temp = nextList[index];
    nextList[index] = nextList[targetIdx];
    nextList[targetIdx] = temp;
    nextList.forEach((it, idx) => { it.order = idx + 1; });
    setSlotMediaImages(nextList);
    saveSlotMediaImages(selectedSlotId, nextList);
    refreshStatuses();
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
  };

  const handlePushAllToCloud = async () => {
    if (isPushingCloud) return;
    setIsPushingCloud(true);
    setCloudSyncStatus(null);
    try {
      const count = await pushAllSlotsToFirestore();
      setCloudSyncStatus(`✓ ${count} स्लॉट्स क्लाउड पर सिंक किए गए!`);
    } catch (err) {
      setCloudSyncStatus(`✗ सिंक त्रुटि: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsPushingCloud(false);
    }
  };

  const handleTestConnection = async () => {
    setIsPushingCloud(true);
    setCloudSyncStatus(null);
    try {
      const ok = await testFirebaseConnection();
      setCloudSyncStatus(ok ? '✓ फ़ायरबेस कनेक्शन सफल है' : '✗ कनेक्शन विफल या ऑफलाइन');
    } catch (err) {
      setCloudSyncStatus(`✗ त्रुटि: ${String(err)}`);
    } finally {
      setIsPushingCloud(false);
    }
  };

  const formCardRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const isSggsSlot = selectedSlotId === 'slot-8-sggs';
  const isUlatbansiSlot = selectedSlotId === 'slot-6-ulatbaasi';
  const isSakhiSangrahSlot = selectedSlotId === 'slot-2-sakhi';
  const isBijakSlot = selectedSlotId === 'slot-3-bijak';
  const isKabirSagarSlot = selectedSlotId === 'slot-5-kabir-sagar';
  const activeSggsChapterMeta = useMemo(() => {
    if (!isSggsSlot) return null;
    return SGGS_21_CHAPTERS.find((c) => c.number === selectedSggsChapterNum) || SGGS_21_CHAPTERS[0];
  }, [isSggsSlot, selectedSggsChapterNum]);

  // Consolidated Authorized Admin Panel state (Darshan Portrait + Sacred Media Studio)
  const [portraitState, setPortraitState] = useState<DarshanPortraitState>(() => getCustomDarshanState());
  const [isUploadingPortrait, setIsUploadingPortrait] = useState<boolean>(false);
  const darshanInputRef = useRef<HTMLInputElement>(null);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [studioTab, setStudioTab] = useState<SacredMediaType>('image');
  const [studioItems, setStudioItems] = useState<SacredMediaItem[]>([]);
  const [studioTitle, setStudioTitle] = useState<string>('');
  const [studioUrl, setStudioUrl] = useState<string>('');
  const [studioFile, setStudioFile] = useState<File | null>(null);
  const [isStudioPublishing, setIsStudioPublishing] = useState<boolean>(false);
  const [isAuthorizedPanelExpanded, setIsAuthorizedPanelExpanded] = useState<boolean>(true);
  const [isGoogleAdminLinking, setIsGoogleAdminLinking] = useState<boolean>(false);

  useEffect(() => {
    const syncAdmin = () => setIsAdmin(isAdminAuthenticated());
    window.addEventListener('sahebworld:admin-auth-change', syncAdmin);
    window.addEventListener('storage', syncAdmin);
    const unsubPortrait = subscribeToCustomPortraitState((next) => setPortraitState(next));
    const unsubMedia = subscribeToSacredMedia((items) => setStudioItems(items));
    return () => {
      window.removeEventListener('sahebworld:admin-auth-change', syncAdmin);
      window.removeEventListener('storage', syncAdmin);
      unsubPortrait();
      unsubMedia();
    };
  }, []);

  const handleAdminLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setAdminAuthenticated(false);
    setIsAdmin(false);
    setAdminNotice(null);
    onClose();
  };

  const handleAdminGoogleLink = async () => {
    if (isGoogleAdminLinking) return;
    setIsGoogleAdminLinking(true);
    setAdminNotice(null);
    try {
      const res = await signInWithGoogleSmart('admin');
      if (res.redirected) {
        setAdminNotice('Google व्यवस्थापक साइन-इन के लिए आगे बढ़ रहे हैं...');
        return;
      }
      if (res.error) {
        setAdminNotice(`✗ ${res.error}`);
      } else {
        setAdminNotice('✓ Google क्लाउड एडमिन लिंक सफल!');
      }
    } catch (err: unknown) {
      setAdminNotice(`✗ ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsGoogleAdminLinking(false);
      setTimeout(() => setAdminNotice(null), 4000);
    }
  };

  const handleAdminPortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingPortrait(true);
    try {
      const res = await publishAdminDarshanPortrait(file, portraitState.objectFit);
      if (res.syncedToCloud) {
        setAdminNotice(
          language === 'pb'
            ? '✓ ਪਾਵਨ ਸਰੂਪ ਅਪਡੇਟ ਤੇ ਕਲਾਉਡ ਸਿੰਕ ਸਫਲ!'
            : language === 'en'
            ? '✓ Portrait updated & synced globally!'
            : '✓ पावन स्वरूप अपडेट व ग्लोबल सिंक सफल!'
        );
      } else if (res.savedLocally) {
        setAdminNotice(
          language === 'pb'
            ? '✓ ਪਾਵਨ ਸਰੂਪ IndexedDB ਵਿੱਚ ਸਥਾਈ ਤੌਰ ਤੇ ਸੇਵ ਹੋਇਆ!'
            : language === 'en'
            ? '✓ Portrait saved permanently in IndexedDB!'
            : '✓ पावन स्वरूप स्थायी रूप से IndexedDB में सहेजा गया!'
        );
      } else {
        setAdminNotice(
          res.error ||
            (language === 'pb'
              ? '✓ ਪਾਵਨ ਸਰੂਪ ਡਿਵਾਈਸ ਤੇ ਸੁਰੱਖਿਅਤ ਸੇਵ ਹੋਇਆ!'
              : language === 'en'
              ? '✓ Portrait saved locally on device!'
              : '✓ पावन स्वरूप सफलतापूर्वक सहेजा गया!')
        );
      }
    } catch (err: any) {
      setAdminNotice(
        err?.message ||
          (language === 'pb' ? 'ਚਿੱਤਰ ਪ੍ਰਕਿਰਿਆ ਵਿੱਚ ਗਲਤੀ' : language === 'en' ? 'Image upload error' : 'छवि संसाधन में त्रुटि')
      );
    } finally {
      setIsUploadingPortrait(false);
      setTimeout(() => setAdminNotice(null), 4500);
    }
  };

  const handleAdminObjectFit = async (fit: DarshanObjectFit) => {
    if (!isAdmin) return;
    await updateAdminDarshanObjectFit(fit);
    setAdminNotice(fit === 'contain' ? '✓ पूर्ण चित्र (Contain)' : '✓ फ़्रेम फ़िट (Cover)');
    setTimeout(() => setAdminNotice(null), 2500);
  };

  const handleAdminResetPortrait = async () => {
    if (!isAdmin) return;
    await resetAdminDarshanPortrait();
    setAdminNotice(
      language === 'pb'
        ? '✓ ਪਾਵਨ ਦਰਸ਼ਨ ਸਰੂਪ ਰੀਸੈੱਟ ਹੋ ਗਿਆ'
        : language === 'en'
        ? '✓ Portrait reset to default'
        : '✓ पावन दर्शन स्वरूप रीसेट हो गया'
    );
    setTimeout(() => setAdminNotice(null), 3000);
  };

  const handleStudioPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setIsStudioPublishing(true);
    const res = await publishAdminSacredMedia({
      mediaType: studioTab,
      title: studioTitle,
      mediaUrl: studioUrl,
      file: studioFile,
      category: studioTab === 'video' ? 'anurag' : studioTab === 'audio' ? 'satsang' : 'darshan',
      speakerOrArtist: 'सतगुरु कबीर साहेब आश्रम',
    });
    setIsStudioPublishing(false);
    if (res.success) {
      setStudioTitle('');
      setStudioUrl('');
      setStudioFile(null);
      setAdminNotice(
        studioTab === 'image'
          ? '✓ पावन छवि दर्शन गैलरी में प्रकाशित हो गई!'
          : studioTab === 'audio'
          ? '✓ ऑडियो वाणी क्लाउड लाइब्रेरी में प्रकाशित हो गई!'
          : '✓ सत्संग वीडियो दर्शन में प्रकाशित हो गया!'
      );
    } else {
      setAdminNotice(`✗ ${res.error}`);
    }
    setTimeout(() => setAdminNotice(null), 4500);
  };

  const handleStudioDelete = async (mediaId: string) => {
    if (!isAdmin) return;
    const res = await deleteAdminSacredMedia(mediaId);
    if (res.success) {
      setAdminNotice('✓ सामग्री क्लाउड से हटाई गई');
      setTimeout(() => setAdminNotice(null), 3000);
    } else {
      setAdminNotice(`✗ ${res.error}`);
    }
  };

  useEffect(() => {
    if (isOpen && (!isAdmin || !isAdminInjectorBuildEnabled() || (import.meta.env.PROD && !isAdminAuthenticated()))) {
      onClose();
    }
  }, [isOpen, isAdmin, onClose]);

  const totalSlots = ADMIN_GRANTH_SLOTS.length;

  const refreshStatuses = useCallback(() => {
    setSlotStatuses(getAllSlotStatuses());
  }, []);

  useEffect(() => {
    if (isOpen && initialSlotId) {
      if (typeof initialSlotId === 'string' && initialSlotId.startsWith('slot-sggs-')) {
        const ch = Number(initialSlotId.replace('slot-sggs-', ''));
        if (ch >= 1 && ch <= 21) setSelectedSggsChapterNum(ch);
      }
      const canonical = (resolveCanonicalSlotId(initialSlotId) as AdminGranthSlotId) || initialSlotId;
      setSelectedSlotId(
        ADMIN_GRANTH_SLOTS.some((s) => s.id === canonical) ? canonical : 'slot-1-nitnem'
      );
      setSelectedCategory('all');
      setStatusFilter('all');
      setSearchQuery('');
    }
  }, [isOpen, initialSlotId]);

  const selectedSlotMeta: AdminGranthSlotDefinition = useMemo(() => {
    return ADMIN_GRANTH_SLOTS.find((s) => s.id === selectedSlotId) || ADMIN_GRANTH_SLOTS[0];
  }, [selectedSlotId]);

  const activeTemplateType = useMemo(
    () => getTemplateTypeForSlot(selectedSlotMeta.slotNumber, slot33SubMode),
    [selectedSlotMeta.slotNumber, slot33SubMode]
  );

  const activeArchetypeMeta = useMemo(
    () => getArchetypeTemplateMeta(selectedSlotMeta.slotNumber, slot33SubMode),
    [selectedSlotMeta.slotNumber, slot33SubMode]
  );

  const activeNoPasteNote = useMemo(
    () => (activeTemplateType === 'no_paste' ? getNoPasteSourceNote(selectedSlotMeta.slotNumber) : null),
    [activeTemplateType, selectedSlotMeta.slotNumber]
  );

  const refreshUnifiedSlotState = useCallback((slotNum: number) => {
    setUnifiedSlotItems(getSlotItems(slotNum));
    setSlotOverrides(getSlotBuiltinOverrides(slotNum));
    const delKeys = getSlotDeletedKeys(slotNum);
    setSlotDeletedIds(delKeys);
    setSlotDeletedKeys(delKeys);
  }, []);

  // Sync slot data & optional built-in preloaded items when slot changes
  useEffect(() => {
    if (!isOpen) return;
    refreshStatuses();
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
    getBackupPreviewCounts().then(setBackupStats).catch(() => {});
    const existingRaw = getSlotRawJson(selectedSlotId);
    setJsonInput(existingRaw);
    setItemsList(parseJsonToEasyItems(existingRaw));
    if (selectedSlotId === 'slot-8-sggs') {
      setSggsItemsList(parseSggsJsonToItems(existingRaw, selectedSlotId, selectedSggsChapterNum));
      const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === selectedSggsChapterNum) || SGGS_21_CHAPTERS[0];
      setSggsAngInput(String(chMeta.angStart));
    } else {
      setSggsItemsList([]);
    }
    if (selectedSlotId === 'slot-6-ulatbaasi') {
      const parsedUb = parseSlot6RawToItems(existingRaw);
      setUlatbansiOverridesList(parsedUb);
      const maxExisting = parsedUb.reduce((acc, it) => Math.max(acc, it.number), 250);
      setUbNumberInput(String(maxExisting + 1));
    } else {
      setUlatbansiOverridesList([]);
      setUbNumberInput('251');
    }
    setUlatbansiRealmFilter('all');
    setUlatbansiItemSearch('');
    setUlatbansiVisibleCount(30);
    setUbShowTrilingual(false);
    setUbRealmInput('kautuhal');
    setUbTitlePbInput('');
    setUbTitleEnInput('');
    setUbVersePbInput('');
    setUbVerseEnInput('');
    setUbOutwardHiInput('');
    setUbOutwardPbInput('');
    setUbOutwardEnInput('');
    setUbInwardPbInput('');
    setUbInwardEnInput('');
    setUbSadhanaHiInput('');
    setUbSadhanaPbInput('');
    setUbSadhanaEnInput('');
    setEditingIndex(null);
    setEditingId(undefined);
    setEditingBuiltinSource(false);
    setEditingRawOrder(undefined);
    setItemSearchQuery('');
    setVisibleUnifiedCount(selectedSlotId === 'slot-1-nitnem' ? 120 : 40);
    setNitnemFormSectionScope('prabhat');
    setNitnemSelectedStubId('');
    setSectionTitleInput('');
    setSectionLinesInput('');
    setSectionBhavarthInput('');
    setSectionEnglishInput('');
    setSggsTitlePbInput('');
    setSggsTitleEnInput('');
    setSggsGurmukhiInput('');
    setSggsRomanInput('');
    setSggsShabdarthInput('');
    setSggsBhavarthPbInput('');
    setSggsChintanHiInput('');
    setSggsChintanPbInput('');
    setSggsChintanEnInput('');
    setSggsAcharanaHiInput('');
    setSggsAcharanaPbInput('');
    setSggsAcharanaEnInput('');
    setSggsSamarpanHiInput('');
    setSggsSamarpanPbInput('');
    setSggsSamarpanEnInput('');
    setSectionAudioUrlInput('');
    setSectionAudioArtistInput('पूज्य पंथ श्री हुजूर आचार्य श्री');
    setSectionAudioDurationInput('05:00');
    setSectionAudioCategoryInput('satsang');
    setBijakSectionIdInput('bijak-sec-1');
    setBijakShabdarthInput('');
    setBijakChintanInput('');
    setBijakAcharanaInput('');
    setBijakSamarpanInput('');
    setSakhiAngIdInput('ang-1');
    setSakhiAngSearchQuery('');
    setKsSectionIdInput('ks-bodh-1');
    setKsSectionSearchQuery('');
    setKsPrasangInput('');
    setKsDialoguesInput([
      { role: 'seeker', speakerHi: 'धनी धर्मदास साहेब (जिज्ञासा)', textHi: '', embeddedVerseHi: '' },
      { role: 'satguru', speakerHi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)', textHi: '', embeddedVerseHi: '' },
    ]);
    setKsSaralBhavarthPbInput('');
    setKsDeepInsightInput('');
    setKsDailyDisciplineInput('');
    setTemplateCopiedFeedback(false);
    setBlankTemplateCopiedFeedback(false);
    setSmartPasteMismatchInfo(null);
    setSanitizeFeedback(null);
    setActionError(null);
    setShowPurgeConfirm(false);

    let cancelled = false;
    const loadBuiltin = async () => {
      try {
        await ensureSlotBuiltinsLoaded(selectedSlotMeta.slotNumber);
        if (!cancelled) {
          refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
        }
        if (selectedSlotId === 'slot-6-ulatbaasi') {
          setIsLoadingUlatbansiBase(true);
          try {
            const all250 = await loadAllUlatvasiDatabase();
            if (!cancelled) {
              setUlatbansiBase250(all250);
              const parsedUb = parseSlot6RawToItems(existingRaw);
              const maxNum = Math.max(
                250,
                ...all250.map((q) => q.number),
                ...parsedUb.map((it) => it.number)
              );
              setUbNumberInput(String(maxNum + 1));
            }
          } finally {
            if (!cancelled) setIsLoadingUlatbansiBase(false);
          }
          return;
        }
      } catch {
        // Ignore built-in preview errors silently
      }
    };
    loadBuiltin();
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedSlotId, selectedSlotMeta.slotNumber, refreshStatuses, refreshUnifiedSlotState]);

  useEffect(() => {
    if (!isOpen || !isSggsSlot || editingIndex !== null || editingId) return;
    const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === selectedSggsChapterNum) || SGGS_21_CHAPTERS[0];
    setSggsAngInput(String(chMeta.angStart));
  }, [isOpen, isSggsSlot, selectedSggsChapterNum, editingIndex, editingId]);

  useEffect(() => {
    if (!isOpen) return;
    hydrateAdminSlotsFromIndexedDB()
      .then(() => {
        refreshStatuses();
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
        const latestRaw = getSlotRawJson(selectedSlotId);
        if (latestRaw && latestRaw !== jsonInput && editingIndex === null && !editingId && !sectionTitleInput.trim()) {
          setJsonInput(latestRaw);
          setItemsList(parseJsonToEasyItems(latestRaw));
          if (selectedSlotId === 'slot-8-sggs') {
            setSggsItemsList(parseSggsJsonToItems(latestRaw, selectedSlotId, selectedSggsChapterNum));
          }
          if (selectedSlotId === 'slot-6-ulatbaasi') {
            setUlatbansiOverridesList(parseSlot6RawToItems(latestRaw));
          }
        }
      })
      .catch(() => {});
  }, [isOpen, selectedSlotId, selectedSlotMeta.slotNumber, selectedSggsChapterNum, refreshStatuses, refreshUnifiedSlotState]);

  useEffect(() => {
    const handleUpdated = (ev: Event) => {
      refreshStatuses();
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      getBackupPreviewCounts().then(setBackupStats).catch(() => {});
      const action = (ev as CustomEvent<{ action?: string }>)?.detail?.action;
      if (
        action === 'firestore-sync' ||
        action === 'hydrate' ||
        action === 'delete' ||
        action === 'recover' ||
        action === 'update' ||
        action === 'purge-single' ||
        action === 'purge'
      ) {
        const latestRaw = getSlotRawJson(selectedSlotId);
        if (editingIndex === null && !editingId && !sectionTitleInput.trim()) {
          setJsonInput(latestRaw);
          setItemsList(latestRaw ? parseJsonToEasyItems(latestRaw) : []);
          if (selectedSlotId === 'slot-8-sggs') {
            setSggsItemsList(latestRaw ? parseSggsJsonToItems(latestRaw, selectedSlotId, selectedSggsChapterNum) : []);
          }
          if (selectedSlotId === 'slot-6-ulatbaasi') {
            setUlatbansiOverridesList(latestRaw ? parseSlot6RawToItems(latestRaw) : []);
          }
        }
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
        e.key === 'saheb_world_injected_data_v1' ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
        refreshStatuses();
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      }
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleUpdated);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleUpdated);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleUpdated);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleUpdated);
      window.removeEventListener('storage', handleStorage);
    };
  }, [
    refreshStatuses,
    refreshUnifiedSlotState,
    selectedSlotId,
    selectedSlotMeta.slotNumber,
    selectedSggsChapterNum,
    editingIndex,
    editingId,
    sectionTitleInput,
  ]);

  const validation = useMemo(() => validateAdminSlotJson(jsonInput), [jsonInput]);

  const visibleDeletedIds = useMemo(
    () => slotDeletedIds.filter((id) => !isInternalDeletionTombstone(id)),
    [slotDeletedIds]
  );

  const loadedSlotsCount = useMemo(
    () => ADMIN_GRANTH_SLOTS.filter((slot) => Boolean(slotStatuses[slot.id]?.loaded)).length,
    [slotStatuses]
  );

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ADMIN_GRANTH_SLOTS.filter((slot) => {
      if (selectedCategory !== 'all' && slot.category !== selectedCategory) return false;
      if (slotRecordTypeFilter !== 'all') {
        const allowed = SLOT_REGISTRY[slotRecordTypeFilter] || [];
        if (!allowed.includes(slot.slotNumber)) return false;
      }
      const isLoaded = Boolean(slotStatuses[slot.id]?.loaded);
      if (statusFilter === 'loaded' && !isLoaded) return false;
      if (statusFilter === 'empty' && isLoaded) return false;
      if (!q) return true;

      const haystack = [
        String(slot.slotNumber),
        `#${slot.slotNumber}`,
        slot.label,
        slot.title.hi,
        slot.title.pb,
        slot.title.en,
        slot.description.hi,
        slot.targetSlug,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory, slotRecordTypeFilter, statusFilter, slotStatuses]);

  const displayedItemsList = useMemo(() => {
    const q = itemSearchQuery.trim().toLowerCase();
    return itemsList.filter((item) => {
      if (selectedSlotId === 'slot-1-nitnem' && nitnemSectionFilter !== 'all') {
        const parent = getNitnemParentInfo(item);
        if (parent.id !== nitnemSectionFilter) return false;
      }
      if (!q) return true;
      const hay = [item.title, ...item.lines, item.bhavarth || ''].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [itemsList, selectedSlotId, nitnemSectionFilter, itemSearchQuery]);

  const nitnemDuplicateInfo = useMemo(() => {
    if (selectedSlotId !== 'slot-1-nitnem') {
      return { cleaned: itemsList, removedCount: 0 };
    }
    return deduplicateNitnemEasyItems(itemsList);
  }, [selectedSlotId, itemsList]);

  const nitnemSavedCanonicalIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    if (selectedSlotId !== 'slot-1-nitnem') return map;
    itemsList.forEach((it, idx) => {
      const scope = getNitnemItemScope(it);
      const matched = matchNitnemChapterStub(
        {
          id: it.id,
          sectionId: it.sectionId,
          compositeKey: it.compositeKey,
          title: it.title,
          order: it.order,
        },
        scope
      );
      if (matched && !map.has(matched.canonical.sectionId)) {
        map.set(matched.canonical.sectionId, idx);
      }
    });
    return map;
  }, [selectedSlotId, itemsList]);

  const displayedBuiltinUnifiedItems = useMemo(() => {
    const q = itemSearchQuery.trim().toLowerCase();
    return unifiedSlotItems.filter((item) => {
      if (item.source === 'injected') return false;
      if (selectedSlotId === 'slot-1-nitnem' && nitnemSectionFilter !== 'all') {
        const secMatch = getNitnemItemScope({
          id: item.id,
          sectionId: item.sectionId,
          compositeKey: item.compositeKey,
          title: item.title.hi,
          lines: item.lines.hi,
        });
        const meta = getCategoryMetaForScope(secMatch);
        if (meta.categoryId !== nitnemSectionFilter) return false;
      }
      if (!q) return true;
      const hay = [item.title.hi, item.title.pb, ...item.lines.hi, item.bhavarth?.hi || ''].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [unifiedSlotItems, selectedSlotId, nitnemSectionFilter, itemSearchQuery]);

  const displayedSggsInjectedWithIdx = useMemo(() => {
    const q = itemSearchQuery.trim().toLowerCase();
    return sggsItemsList
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (item.chapterNum !== selectedSggsChapterNum) return false;
        if (!q) return true;
        return [item.titleHi, ...item.moolDevanagari, ...item.moolGurmukhi, item.bhavarthHi]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [sggsItemsList, selectedSggsChapterNum, itemSearchQuery]);

  const displayedSggsBuiltinItems = useMemo(() => {
    if (!isSggsSlot) return [];
    const q = itemSearchQuery.trim().toLowerCase();
    return unifiedSlotItems.filter((item) => {
      if (item.source === 'injected') return false;
      if ((item.chapterNum || 1) !== selectedSggsChapterNum) return false;
      if (!q) return true;
      return [item.title.hi, ...item.lines.hi, item.bhavarth?.hi || ''].join(' ').toLowerCase().includes(q);
    });
  }, [isSggsSlot, unifiedSlotItems, selectedSggsChapterNum, itemSearchQuery]);

  const ulatbansiUnifiedList = useMemo<UlatbansiUnifiedManagerEntry[]>(() => {
    if (!isUlatbansiSlot) return [];
    const compiledOverrides =
      ulatbansiOverridesList.length > 0 ? compileSlot6ItemsToJson(ulatbansiOverridesList) : '';
    const deletedSet = new Set(slotDeletedIds);
    return buildAdminUlatbansiManagerList(ulatbansiBase250, compiledOverrides).filter(
      (entry) => !deletedSet.has(entry.id)
    );
  }, [isUlatbansiSlot, ulatbansiBase250, ulatbansiOverridesList, slotDeletedIds]);

  const ulatbansiNextCustomNumber = useMemo(() => {
    const maxNum = ulatbansiUnifiedList.reduce((acc, e) => Math.max(acc, e.number), 250);
    return maxNum + 1;
  }, [ulatbansiUnifiedList]);

  const filteredUlatbansiList = useMemo(() => {
    if (!isUlatbansiSlot) return [];
    const q = ulatbansiItemSearch.trim().toLowerCase();
    return ulatbansiUnifiedList.filter((entry) => {
      if (ulatbansiRealmFilter === 'customized') {
        if (entry.source === 'builtin') return false;
      } else if (ulatbansiRealmFilter !== 'all' && entry.realm !== ulatbansiRealmFilter) {
        return false;
      }
      if (!q) return true;
      const it = entry.item;
      const hay = [
        String(entry.number),
        `#${entry.number}`,
        it.titleHi,
        it.titlePb,
        it.titleEn,
        it.verseHi,
        it.outwardImageryHi,
        it.inwardEssenceHi,
        it.practicalSadhanaHi,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [isUlatbansiSlot, ulatbansiUnifiedList, ulatbansiRealmFilter, ulatbansiItemSearch]);

  if (!isOpen || !isAdmin || !isAdminInjectorBuildEnabled() || (import.meta.env.PROD && !isAdminAuthenticated())) return null;

  const showSuccessToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const showInlineSanitizeStatus = (msg: string) => {
    setSanitizeFeedback(msg);
    showSuccessToast(msg);
    window.setTimeout(() => {
      setSanitizeFeedback((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleAutoFillSggsScripts = () => {
    const devLines = toCleanLinesArray(sectionLinesInput);
    const gurLines = toCleanLinesArray(sggsGurmukhiInput);
    const romLines = toCleanLinesArray(sggsRomanInput);

    if (devLines.length === 0 && gurLines.length === 0) {
      setActionError('लिपि रूपांतरण हेतु पहले गुरमुखी या देवनागरी मूलवाणी लिखें।');
      return;
    }
    setActionError(null);

    const nextDev = devLines.length > 0 ? devLines : gurLines.map((l) => gurmukhiToDevanagari(l));
    const nextGur = gurLines.length > 0 ? gurLines : nextDev.map((l) => devanagariToGurmukhi(l));
    const nextRom = romLines.length > 0 ? romLines : nextDev.map((l) => devanagariToRoman(l));

    if (devLines.length === 0) setSectionLinesInput(nextDev.join('\n'));
    if (gurLines.length === 0) setSggsGurmukhiInput(nextGur.join('\n'));
    if (romLines.length === 0) setSggsRomanInput(nextRom.join('\n'));

    if (sectionTitleInput.trim() && !sggsTitlePbInput.trim()) {
      setSggsTitlePbInput(devanagariToGurmukhi(sectionTitleInput.trim()));
    }
    showInlineSanitizeStatus('✓ 3-in-1 मूलवाणी की रिक्त लिपियाँ स्वतः भरी गईं (मूल पाठ अक्षुण्ण है)!');
  };

  const handleSanitizeFormText = async () => {
    setActionError(null);
    if (cmsMode === 'raw') {
      if (!jsonInput.trim()) {
        setActionError('शुद्ध करने के लिए कृपया JSON कोड बॉक्स में पाठ लिखें।');
        return;
      }
      if (isSggsSlot) {
        const parsedSggs = parseSggsJsonToItems(jsonInput, selectedSlotId, selectedSggsChapterNum);
        if (parsedSggs.length > 0) {
          const cleaned = compileSggsItemsToJson(parsedSggs, selectedSlotId, selectedSggsChapterNum);
          setJsonInput(cleaned);
          setSggsItemsList(parseSggsJsonToItems(cleaned, selectedSlotId, selectedSggsChapterNum));
          showInlineSanitizeStatus('✓ SGGS व्याख्या व वर्तनी शुद्ध की गई (मूलवाणी अक्षुण्ण है)!');
          return;
        }
      }
      if (isUlatbansiSlot) {
        const parsedUb = parseSlot6RawToItems(jsonInput);
        if (parsedUb.length > 0) {
          const cleaned = compileSlot6ItemsToJson(parsedUb);
          setJsonInput(cleaned);
          setUlatbansiOverridesList(parseSlot6RawToItems(cleaned));
          showInlineSanitizeStatus('✓ उलटबांसी JSON वर्तनी व सामूहिक स्वर शुद्ध किया गया!');
          return;
        }
      }
      const parsedEasy = parseJsonToEasyItems(jsonInput);
      if (parsedEasy.length > 0) {
        const cleaned = compileEasyItemsToJson(parsedEasy, selectedSlotId);
        const changed = cleaned !== jsonInput;
        setJsonInput(cleaned);
        setItemsList(parseJsonToEasyItems(cleaned));
        showInlineSanitizeStatus(
          changed
            ? '✓ JSON की सभी वाणी व वर्तनी शुद्ध की गई!'
            : '✓ JSON पाठ पहले से पूर्णतः शुद्ध है!'
        );
      } else {
        const cleanedRaw = sanitizeSacredText(jsonInput);
        setJsonInput(cleanedRaw);
        showInlineSanitizeStatus('✓ पावन वाणी शुद्ध की गई!');
      }
      return;
    }

    if (isSggsSlot) {
      const nextBh = sectionBhavarthInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(sectionBhavarthInput), 'hi')
        : '';
      const nextCh = sggsChintanHiInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(sggsChintanHiInput), 'hi')
        : '';
      const nextAc = sggsAcharanaHiInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(sggsAcharanaHiInput), 'hi')
        : '';
      const nextSm = sggsSamarpanHiInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(sggsSamarpanHiInput), 'hi')
        : '';
      const nextEn = sectionEnglishInput.trim()
        ? enforceCollectivePronouns(sanitizeEnglishSacredText(sectionEnglishInput), 'en')
        : '';
      setSectionBhavarthInput(nextBh);
      setSggsChintanHiInput(nextCh);
      setSggsAcharanaHiInput(nextAc);
      setSggsSamarpanHiInput(nextSm);
      setSectionEnglishInput(nextEn);
      showInlineSanitizeStatus('✓ ५ चरण व्याख्या (सतगुरु/सत्यनाम/साहेब व सामूहिक स्वर) शुद्ध की गई!');
      return;
    }

    if (isUlatbansiSlot) {
      const hasUbForm =
        Boolean(sectionTitleInput.trim()) ||
        Boolean(sectionLinesInput.trim()) ||
        Boolean(ubOutwardHiInput.trim()) ||
        Boolean(sectionBhavarthInput.trim()) ||
        Boolean(ubSadhanaHiInput.trim());

      if (hasUbForm) {
        setSectionTitleInput(purifyUlatbansiSacredSpelling(sectionTitleInput, 'hi'));
        setSectionLinesInput(
          sectionLinesInput
            .split('\n')
            .map((l) => purifyUlatbansiSacredSpelling(l, 'hi'))
            .join('\n')
        );
        setUbOutwardHiInput(purifyUlatbansiCommentary(ubOutwardHiInput, 'hi'));
        setSectionBhavarthInput(purifyUlatbansiCommentary(sectionBhavarthInput, 'hi'));
        setUbSadhanaHiInput(purifyUlatbansiCommentary(ubSadhanaHiInput, 'hi'));
        if (ubTitlePbInput.trim()) setUbTitlePbInput(purifyUlatbansiSacredSpelling(ubTitlePbInput, 'pb'));
        if (ubTitleEnInput.trim()) setUbTitleEnInput(purifyUlatbansiSacredSpelling(ubTitleEnInput, 'en'));
        if (ubVersePbInput.trim()) setUbVersePbInput(purifyUlatbansiSacredSpelling(ubVersePbInput, 'pb'));
        if (ubVerseEnInput.trim()) setUbVerseEnInput(purifyUlatbansiSacredSpelling(ubVerseEnInput, 'en'));
        if (ubOutwardPbInput.trim()) setUbOutwardPbInput(purifyUlatbansiCommentary(ubOutwardPbInput, 'pb'));
        if (ubOutwardEnInput.trim()) setUbOutwardEnInput(purifyUlatbansiCommentary(ubOutwardEnInput, 'en'));
        if (ubInwardPbInput.trim()) setUbInwardPbInput(purifyUlatbansiCommentary(ubInwardPbInput, 'pb'));
        if (ubInwardEnInput.trim()) setUbInwardEnInput(purifyUlatbansiCommentary(ubInwardEnInput, 'en'));
        if (ubSadhanaPbInput.trim()) setUbSadhanaPbInput(purifyUlatbansiCommentary(ubSadhanaPbInput, 'pb'));
        if (ubSadhanaEnInput.trim()) setUbSadhanaEnInput(purifyUlatbansiCommentary(ubSadhanaEnInput, 'en'));
        showInlineSanitizeStatus('✓ उलटबांसी शीर्षक, मूल वाणी व व्याख्या (सतगुरु/सत्यनाम/साहेब व हम/हमें) शुद्ध की गई!');
        return;
      }
      if (ulatbansiOverridesList.length > 0) {
        await persistUlatbansiOverrides(
          ulatbansiOverridesList,
          `✓ स्लॉट #6 की सभी ${ulatbansiOverridesList.length} प्रविष्टियाँ शुद्ध व सहेजी गईं!`
        );
        return;
      }
      setActionError('शुद्ध करने हेतु पहले उलटबांसी का शीर्षक या वाणी लिखें।');
      return;
    }

    const hasFormContent =
      Boolean(sectionTitleInput.trim()) ||
      Boolean(sectionLinesInput.trim()) ||
      Boolean(sectionBhavarthInput.trim()) ||
      Boolean(sectionEnglishInput.trim()) ||
      Boolean(bijakChintanInput.trim()) ||
      Boolean(bijakAcharanaInput.trim()) ||
      Boolean(bijakSamarpanInput.trim()) ||
      Boolean(ksPrasangInput.trim()) ||
      Boolean(ksDeepInsightInput.trim()) ||
      Boolean(ksDailyDisciplineInput.trim()) ||
      ksDialoguesInput.some((d) => Boolean(d.textHi.trim() || d.embeddedVerseHi.trim()));

    if (hasFormContent) {
      const nextTitle = sanitizeSacredText(sectionTitleInput);
      const nextLines = sanitizeSacredText(sectionLinesInput);
      const nextBhavarth = sectionBhavarthInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(sectionBhavarthInput), 'hi')
        : '';
      const nextEnglish = sectionEnglishInput.trim()
        ? enforceCollectivePronouns(sanitizeEnglishSacredText(sectionEnglishInput), 'en')
        : '';
      setSectionTitleInput(nextTitle);
      setSectionLinesInput(nextLines);
      setSectionBhavarthInput(nextBhavarth);
      setSectionEnglishInput(nextEnglish);

      if (isBijakSlot || isSakhiSangrahSlot) {
        if (bijakChintanInput.trim()) {
          setBijakChintanInput(enforceCollectivePronouns(autoCorrectSacredText(bijakChintanInput), 'hi'));
        }
        if (bijakAcharanaInput.trim()) {
          setBijakAcharanaInput(enforceCollectivePronouns(autoCorrectSacredText(bijakAcharanaInput), 'hi'));
        }
        if (bijakSamarpanInput.trim()) {
          setBijakSamarpanInput(enforceCollectivePronouns(autoCorrectSacredText(bijakSamarpanInput), 'hi'));
        }
        if (bijakShabdarthInput.trim()) {
          setBijakShabdarthInput(autoCorrectSacredText(bijakShabdarthInput));
        }
      }

      if (isKabirSagarSlot) {
        if (ksPrasangInput.trim()) {
          setKsPrasangInput(enforceCollectivePronouns(autoCorrectSacredText(ksPrasangInput), 'hi'));
        }
        if (ksDeepInsightInput.trim()) {
          setKsDeepInsightInput(enforceCollectivePronouns(autoCorrectSacredText(ksDeepInsightInput), 'hi'));
        }
        if (ksDailyDisciplineInput.trim()) {
          setKsDailyDisciplineInput(enforceCollectivePronouns(autoCorrectSacredText(ksDailyDisciplineInput), 'hi'));
        }
        setKsDialoguesInput((prev) =>
          prev.map((d) => ({
            ...d,
            speakerHi: sanitizeSacredText(d.speakerHi),
            textHi: d.textHi.trim() ? enforceCollectivePronouns(autoCorrectSacredText(d.textHi), 'hi') : '',
            embeddedVerseHi: sanitizeSacredText(d.embeddedVerseHi),
          }))
        );
      }

      showInlineSanitizeStatus('✓ शीर्षक, वाणी, संवाद व ५-चरणीय व्याख्या (सतगुरु/सत्यनाम/साहेब व हम/हमें) शुद्ध की गई!');
      return;
    }

    if (itemsList.length > 0) {
      const cleanedJson = compileEasyItemsToJson(itemsList, selectedSlotId);
      const cleanedItems = parseJsonToEasyItems(cleanedJson);
      setItemsList(cleanedItems);
      setJsonInput(cleanedJson);
      await persistEasyItems(
        cleanedItems,
        `✓ स्लॉट के सभी ${cleanedItems.length} पाठ स्वतः शुद्ध व सहेजे गए!`
      );
      showInlineSanitizeStatus(`✓ सभी ${cleanedItems.length} पाठ शुद्ध किए गए!`);
      return;
    }

    setActionError('शुद्ध करने हेतु पहले शीर्षक या वाणी बॉक्स में पाठ लिखें।');
  };

  const handleSlotAudioFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsPinningSlotAudio(true);
    setActionError(null);
    try {
      const savedMedia = await saveOfflineMediaFile(file);
      const mediaId = editingId || savedMedia.id;
      setEditingId(mediaId);
      if (!sectionTitleInput.trim()) {
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (baseName) setSectionTitleInput(sanitizeSacredText(baseName));
      }
      if (savedMedia.kind === 'audio') {
        await pinAudioBlobForOffline(
          {
            id: mediaId,
            title: sanitizeSacredText(sectionTitleInput.trim() || file.name),
            artist: sanitizeSacredText(sectionAudioArtistInput.trim() || 'पूज्य पंथ श्री हुजूर आचार्य श्री'),
            category: sectionAudioCategoryInput,
            duration: sectionAudioDurationInput.trim() || '05:00',
            mediaUrl: savedMedia.mediaUrl,
          },
          file
        ).catch(() => {});
      }
      setSectionAudioUrlInput(savedMedia.mediaUrl);
      showSuccessToast(
        `✓ फ़ाइल "${file.name}" (${formatOfflineMediaSize(savedMedia.sizeBytes)}) ऑफ़लाइन स्टोरेज (sahebworld_offline_media_db) में सेव हो गई!`
      );
    } catch (err: any) {
      setActionError(err?.message || 'फ़ाइल ऑफ़लाइन सेव करने में समस्या हुई।');
    } finally {
      setIsPinningSlotAudio(false);
    }
  };

  const persistEasyItems = async (
    nextItems: EasyHindiItem[],
    successMsg: string,
    deletedTokens: string[] = []
  ) => {
    setIsSaving(true);
    setActionError(null);
    try {
      if (nextItems.length === 0) {
        await clearSlotInjectedItemsKeepingTombstones(selectedSlotId, '', 0, deletedTokens);
        setItemsList([]);
        setJsonInput('');
        refreshStatuses();
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
        showSuccessToast(successMsg);
        return true;
      }

      const payload = compileEasyItemsToJson(nextItems, selectedSlotId);
      const valResult = validateAdminSlotJson(payload);
      if (!valResult.valid) {
        setActionError(valResult.errorHi || valResult.errorEn || 'अमान्य डेटा संरचना');
        return false;
      }

      const result =
        deletedTokens.length > 0
          ? await clearSlotInjectedItemsKeepingTombstones(
              selectedSlotId,
              payload,
              nextItems.length,
              deletedTokens
            )
          : await injectSlotJson(selectedSlotId, payload);
      if (!result.ok) {
        setActionError('errorHi' in result ? result.errorHi || result.errorEn || 'डेटा सहेजने में त्रुटि हुई' : 'डेटा सहेजने में त्रुटि हुई');
        return false;
      }

      const syncedItems = parseJsonToEasyItems(payload);
      setItemsList(syncedItems);
      setJsonInput(payload);
      refreshStatuses();
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      showSuccessToast(
        result.offlineSaved
          ? `${successMsg} (ऑफ़लाइन सहेजा गया — इंटरनेट जुड़ते ही क्लाउड में सिंक होगा)`
          : successMsg
      );
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const persistSggsItems = async (
    nextItems: SggsEasyItem[],
    successMsg: string,
    deletedTokens: string[] = []
  ) => {
    setIsSaving(true);
    setActionError(null);
    try {
      if (nextItems.length === 0) {
        await clearSlotInjectedItemsKeepingTombstones(selectedSlotId, '', 0, deletedTokens);
        setSggsItemsList([]);
        setItemsList([]);
        setJsonInput('');
        refreshStatuses();
        refreshUnifiedSlotState(8);
        showSuccessToast(successMsg);
        return true;
      }

      const payload = compileSggsItemsToJson(nextItems, selectedSlotId, selectedSggsChapterNum);
      const valResult = validateAdminSlotJson(payload);
      if (!valResult.valid) {
        setActionError(valResult.errorHi || valResult.errorEn || 'अमान्य डेटा संरचना');
        return false;
      }

      const result =
        deletedTokens.length > 0
          ? await clearSlotInjectedItemsKeepingTombstones(
              selectedSlotId,
              payload,
              nextItems.length,
              deletedTokens
            )
          : await injectSlotJson(selectedSlotId, payload);
      if (!result.ok) {
        setActionError('errorHi' in result ? result.errorHi || result.errorEn || 'डेटा सहेजने में त्रुटि हुई' : 'डेटा सहेजने में त्रुटि हुई');
        return false;
      }

      setSggsItemsList(parseSggsJsonToItems(payload, selectedSlotId, selectedSggsChapterNum));
      setItemsList(parseJsonToEasyItems(payload));
      setJsonInput(payload);
      refreshStatuses();
      refreshUnifiedSlotState(8);
      showSuccessToast(
        result.offlineSaved
          ? `${successMsg} (ऑफ़लाइन सहेजा गया — इंटरनेट जुड़ते ही क्लाउड में सिंक होगा)`
          : successMsg
      );
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const resetSggsFormFields = () => {
    const chNum = getSggsChapterFromSlotId(selectedSlotId, selectedSggsChapterNum);
    const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === chNum) || SGGS_21_CHAPTERS[0];
    setSggsAngInput(String(chMeta.angStart));
    setSectionTitleInput('');
    setSggsTitlePbInput('');
    setSggsTitleEnInput('');
    setSggsGurmukhiInput('');
    setSectionLinesInput('');
    setSggsRomanInput('');
    setSggsShabdarthInput('');
    setSectionBhavarthInput('');
    setSggsBhavarthPbInput('');
    setSectionEnglishInput('');
    setSggsChintanHiInput('');
    setSggsChintanPbInput('');
    setSggsChintanEnInput('');
    setSggsAcharanaHiInput('');
    setSggsAcharanaPbInput('');
    setSggsAcharanaEnInput('');
    setSggsSamarpanHiInput('');
    setSggsSamarpanPbInput('');
    setSggsSamarpanEnInput('');
  };

  const handleEditLoadedSggsItem = (idx: number) => {
    const target = sggsItemsList[idx];
    if (!target) return;
    setEditingIndex(idx);
    setEditingId(target.id);
    setEditingBuiltinSource(false);
    setEditingRawOrder(undefined);
    if (target.chapterNum >= 1 && target.chapterNum <= 21) {
      setSelectedSggsChapterNum(target.chapterNum);
    }
    setSggsAngInput(String(target.ang || activeSggsChapterMeta?.angStart || 91));
    setSectionTitleInput(target.titleHi);
    setSggsTitlePbInput(target.titlePb);
    setSggsTitleEnInput(target.titleEn);
    setSggsGurmukhiInput(target.moolGurmukhi.join('\n'));
    setSectionLinesInput(target.moolDevanagari.join('\n'));
    setSggsRomanInput(target.moolRoman.join('\n'));
    setSggsShabdarthInput(target.shabdarthLines);
    setSectionBhavarthInput(target.bhavarthHi);
    setSggsBhavarthPbInput(target.bhavarthPb);
    setSectionEnglishInput(target.bhavarthEn);
    setSggsChintanHiInput(target.chintanHi);
    setSggsChintanPbInput(target.chintanPb);
    setSggsChintanEnInput(target.chintanEn);
    setSggsAcharanaHiInput(target.acharanaHi);
    setSggsAcharanaPbInput(target.acharanaPb);
    setSggsAcharanaEnInput(target.acharanaEn);
    setSggsSamarpanHiInput(target.samarpanHi);
    setSggsSamarpanPbInput(target.samarpanPb);
    setSggsSamarpanEnInput(target.samarpanEn);
    setActionError(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => titleInputRef.current?.focus(), 120);
  };

  const handleEditBuiltinSggsItem = (uItem: SahebSlotItem) => {
    const raw = (uItem.raw || {}) as Record<string, unknown>;
    const chNum = uItem.chapterNum || Number(raw.chapterNum) || selectedSggsChapterNum || 21;
    setEditingIndex(null);
    setEditingId(uItem.id);
    setEditingBuiltinSource(true);
    setEditingRawOrder(uItem.order);
    if (chNum >= 1 && chNum <= 21) {
      setSelectedSggsChapterNum(chNum);
    }
    setSggsAngInput(String(uItem.ang || raw.ang || activeSggsChapterMeta?.angStart || 1364));
    setSectionTitleInput(stripSmartPasteTags(uItem.title.hi));
    setSggsTitlePbInput(stripSmartPasteTags(uItem.title.pb));
    setSggsTitleEnInput(stripSmartPasteTags(uItem.title.en));
    setSggsGurmukhiInput((Array.isArray(raw.moolGurmukhi) ? (raw.moolGurmukhi as string[]) : uItem.lines.pb).map((l) => stripSmartPasteTags(String(l))).join('\n'));
    setSectionLinesInput((Array.isArray(raw.moolDevanagari) ? (raw.moolDevanagari as string[]) : uItem.lines.hi).map((l) => stripSmartPasteTags(String(l))).join('\n'));
    setSggsRomanInput((Array.isArray(raw.moolRoman) ? (raw.moolRoman as string[]) : uItem.lines.en).map((l) => stripSmartPasteTags(String(l))).join('\n'));
    const rawShab = raw.shabdarth;
    const shabLines = Array.isArray(rawShab)
      ? rawShab
          .map((sh) => {
            if (!sh || typeof sh !== 'object') return '';
            const so = sh as Record<string, unknown>;
            const m = readLocTriple(so.meaning);
            const w = String(so.word || '').trim();
            return w ? `${w} : ${m.hi}${m.pb ? ` | ${m.pb}` : ''}${m.en ? ` | ${m.en}` : ''}` : '';
          })
          .filter(Boolean)
          .join('\n')
      : '';
    setSggsShabdarthInput(shabLines);
    const bh = readLocTriple(raw.bhavarth);
    const ch = readLocTriple(raw.chintan);
    const ac = readLocTriple(raw.acharana);
    const sm = readLocTriple(raw.samarpan);
    setSectionBhavarthInput(bh.hi || uItem.bhavarth?.hi || '');
    setSggsBhavarthPbInput(bh.pb || uItem.bhavarth?.pb || '');
    setSectionEnglishInput(bh.en || uItem.bhavarth?.en || '');
    setSggsChintanHiInput(ch.hi);
    setSggsChintanPbInput(ch.pb);
    setSggsChintanEnInput(ch.en);
    setSggsAcharanaHiInput(ac.hi);
    setSggsAcharanaPbInput(ac.pb);
    setSggsAcharanaEnInput(ac.en);
    setSggsSamarpanHiInput(sm.hi);
    setSggsSamarpanPbInput(sm.pb);
    setSggsSamarpanEnInput(sm.en);
    setActionError(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => titleInputRef.current?.focus(), 120);
  };

  const handleDeleteLoadedSggsItem = async (idx: number) => {
    const target = sggsItemsList[idx];
    const nextItems = sggsItemsList.filter((_, i) => i !== idx);
    const deletedTokens = target
      ? collectRawItemDeletionTokens({ id: target.id, title: target.titleHi }, selectedSlotId, idx)
      : [];
    if (editingIndex === idx) {
      setEditingIndex(null);
      setEditingId(undefined);
      resetSggsFormFields();
    } else if (editingIndex !== null && editingIndex > idx) {
      setEditingIndex(editingIndex - 1);
    }
    await persistSggsItems(
      nextItems,
      target ? `🗑️ "${target.titleHi}" स्थायी रूप से हटाया गया!` : '🗑️ वाणी स्थायी रूप से हटाई गई!',
      deletedTokens
    );
  };

  const handleMoveLoadedSggsItem = async (idx: number, direction: -1 | 1) => {
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= sggsItemsList.length) return;
    const reordered = [...sggsItemsList];
    const tmp = reordered[idx];
    reordered[idx] = reordered[swapIdx];
    reordered[swapIdx] = tmp;
    const normalized = reordered.map((it, i) => ({
      ...it,
      extra: { ...(it.extra || {}), order: i + 1 },
    }));
    await persistSggsItems(normalized, '✓ क्रम अद्यतन किया गया!');
  };

  const persistUlatbansiOverrides = async (
    nextSparseItems: UlatbansiSlot6Item[],
    successMsg: string,
    deletedTokens: string[] = []
  ) => {
    setIsSaving(true);
    setActionError(null);
    try {
      if (nextSparseItems.length === 0) {
        await clearSlotInjectedItemsKeepingTombstones('slot-6-ulatbaasi', '', 0, deletedTokens);
        setUlatbansiOverridesList([]);
        setItemsList([]);
        setJsonInput('');
        refreshStatuses();
        refreshUnifiedSlotState(6);
        showSuccessToast(successMsg);
        return true;
      }

      const payload = compileSlot6ItemsToJson(nextSparseItems);
      const valResult = validateAdminSlotJson(payload);
      if (!valResult.valid) {
        setActionError(valResult.errorHi || valResult.errorEn || 'अमान्य उलटबांसी डेटा संरचना');
        return false;
      }

      const result =
        deletedTokens.length > 0
          ? await clearSlotInjectedItemsKeepingTombstones(
              'slot-6-ulatbaasi',
              payload,
              nextSparseItems.length,
              deletedTokens
            )
          : await injectSlotJson('slot-6-ulatbaasi', payload);
      if (!result.ok) {
        setActionError('errorHi' in result ? result.errorHi || result.errorEn || 'डेटा सहेजने में त्रुटि हुई' : 'डेटा सहेजने में त्रुटि हुई');
        return false;
      }

      setUlatbansiOverridesList(parseSlot6RawToItems(payload));
      setItemsList(parseJsonToEasyItems(payload));
      setJsonInput(payload);
      refreshStatuses();
      refreshUnifiedSlotState(6);
      showSuccessToast(
        result.offlineSaved
          ? `${successMsg} (ऑफ़लाइन सहेजा गया — इंटरनेट जुड़ते ही क्लाउड में सिंक होगा)`
          : successMsg
      );
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const resetUlatbansiFormFields = (suggestedNum?: number) => {
    setUbRealmInput('kautuhal');
    setUbNumberInput(String(suggestedNum ?? ulatbansiNextCustomNumber));
    setSectionTitleInput('');
    setUbTitlePbInput('');
    setUbTitleEnInput('');
    setSectionLinesInput('');
    setUbVersePbInput('');
    setUbVerseEnInput('');
    setUbOutwardHiInput('');
    setUbOutwardPbInput('');
    setUbOutwardEnInput('');
    setSectionBhavarthInput('');
    setUbInwardPbInput('');
    setUbInwardEnInput('');
    setUbSadhanaHiInput('');
    setUbSadhanaPbInput('');
    setUbSadhanaEnInput('');
    setUbShowTrilingual(false);
  };

  const handleEditUlatbansiEntry = (entry: UlatbansiUnifiedManagerEntry) => {
    const it = entry.item;
    setEditingIndex(null);
    setEditingId(entry.id);
    setUbRealmInput(entry.realm);
    setUbNumberInput(String(entry.number));
    setSectionTitleInput(it.titleHi);
    setUbTitlePbInput(it.titlePb);
    setUbTitleEnInput(it.titleEn);
    setSectionLinesInput(it.verseHi);
    setUbVersePbInput(it.versePb);
    setUbVerseEnInput(it.verseEn);
    setUbOutwardHiInput(it.outwardImageryHi);
    setUbOutwardPbInput(it.outwardImageryPb);
    setUbOutwardEnInput(it.outwardImageryEn);
    setSectionBhavarthInput(it.inwardEssenceHi);
    setUbInwardPbInput(it.inwardEssencePb);
    setUbInwardEnInput(it.inwardEssenceEn);
    setUbSadhanaHiInput(it.practicalSadhanaHi);
    setUbSadhanaPbInput(it.practicalSadhanaPb);
    setUbSadhanaEnInput(it.practicalSadhanaEn);
    setActionError(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => titleInputRef.current?.focus(), 120);
  };

  const handleResetUlatbansiOverride = async (id: string) => {
    const target = ulatbansiOverridesList.find((it) => it.id === id);
    const next = ulatbansiOverridesList.filter((it) => it.id !== id);
    if (editingId === id) {
      setEditingId(undefined);
      setEditingIndex(null);
      resetUlatbansiFormFields();
    }
    await persistUlatbansiOverrides(
      next,
      target
        ? `↺ "${target.titleHi}" मूल संकलन रूप पर सफलतापूर्वक रीसेट किया गया!`
        : '↺ उलटबांसी पद मूल रूप पर रीसेट किया गया!'
    );
  };

  const handleDeleteUlatbansiCustom = async (id: string) => {
    const target = ulatbansiOverridesList.find((it) => it.id === id);
    const next = ulatbansiOverridesList.filter((it) => it.id !== id);
    const deletedTokens = target
      ? collectRawItemDeletionTokens({ id: target.id, title: target.titleHi }, 'slot-6-ulatbaasi')
      : [id];
    if (editingId === id) {
      setEditingId(undefined);
      setEditingIndex(null);
      resetUlatbansiFormFields();
    }
    await persistUlatbansiOverrides(
      next,
      target ? `🗑️ "${target.titleHi}" स्थायी रूप से हटाया गया!` : '🗑️ कस्टम उलटबांसी पद स्थायी रूप से हटाया गया!',
      deletedTokens
    );
  };

  const handleAddOrUpdateSection = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setActionError(null);

    if (isUlatbansiSlot) {
      const cleanTitleHi = purifyUlatbansiSacredSpelling(sectionTitleInput, 'hi').trim();
      const cleanVerseHi = sectionLinesInput
        .split('\n')
        .map((l) => purifyUlatbansiSacredSpelling(l, 'hi'))
        .filter(Boolean)
        .join('\n');
      const cleanOutHi = purifyUlatbansiCommentary(ubOutwardHiInput, 'hi');
      const cleanInHi = purifyUlatbansiCommentary(sectionBhavarthInput, 'hi');
      const cleanSadHi = purifyUlatbansiCommentary(ubSadhanaHiInput, 'hi');

      if (!cleanTitleHi) {
        setActionError('कृपया पहले उलटबांसी का "शीर्षक (Title)" लिखें।');
        titleInputRef.current?.focus();
        return;
      }
      if (!cleanVerseHi) {
        setActionError('कृपया "मूल उलटबांसी वाणी (Original Verse)" लिखें।');
        return;
      }

      const builtinMatch = editingId
        ? ulatbansiBase250.find((q) => q.id === editingId)
        : undefined;
      const parsedNum = parseInt(ubNumberInput.trim(), 10);
      const resolvedNumber = builtinMatch
        ? builtinMatch.number
        : Number.isFinite(parsedNum) && parsedNum > 0
        ? parsedNum
        : ulatbansiNextCustomNumber;

      let resolvedId = editingId || `ub-${resolvedNumber}`;
      if (!editingId && ulatbansiUnifiedList.some((entry) => entry.id === resolvedId)) {
        resolvedId = `ub-${ulatbansiNextCustomNumber}`;
      }

      const existingOverride = ulatbansiOverridesList.find((it) => it.id === resolvedId);
      const nextItem: UlatbansiSlot6Item = {
        id: resolvedId,
        number: builtinMatch ? builtinMatch.number : resolvedNumber,
        realm: ubRealmInput,
        titleHi: cleanTitleHi,
        titlePb: ubTitlePbInput.trim() ? purifyUlatbansiSacredSpelling(ubTitlePbInput, 'pb') : '',
        titleEn: ubTitleEnInput.trim() ? purifyUlatbansiSacredSpelling(ubTitleEnInput, 'en') : '',
        verseHi: cleanVerseHi,
        versePb: ubVersePbInput.trim() ? purifyUlatbansiSacredSpelling(ubVersePbInput, 'pb') : '',
        verseEn: ubVerseEnInput.trim() ? purifyUlatbansiSacredSpelling(ubVerseEnInput, 'en') : '',
        outwardImageryHi: cleanOutHi,
        outwardImageryPb: ubOutwardPbInput.trim() ? purifyUlatbansiCommentary(ubOutwardPbInput, 'pb') : '',
        outwardImageryEn: ubOutwardEnInput.trim() ? purifyUlatbansiCommentary(ubOutwardEnInput, 'en') : '',
        inwardEssenceHi: cleanInHi,
        inwardEssencePb: ubInwardPbInput.trim() ? purifyUlatbansiCommentary(ubInwardPbInput, 'pb') : '',
        inwardEssenceEn: ubInwardEnInput.trim() ? purifyUlatbansiCommentary(ubInwardEnInput, 'en') : '',
        practicalSadhanaHi: cleanSadHi,
        practicalSadhanaPb: ubSadhanaPbInput.trim() ? purifyUlatbansiCommentary(ubSadhanaPbInput, 'pb') : '',
        practicalSadhanaEn: ubSadhanaEnInput.trim() ? purifyUlatbansiCommentary(ubSadhanaEnInput, 'en') : '',
        ...(existingOverride?.extra ? { extra: existingOverride.extra } : {}),
      };

      const existingIdx = ulatbansiOverridesList.findIndex(
        (it) => it.id === resolvedId || (builtinMatch && it.number === builtinMatch.number)
      );
      const nextSparse =
        existingIdx >= 0
          ? ulatbansiOverridesList.map((it, idx) => (idx === existingIdx ? nextItem : it))
          : [...ulatbansiOverridesList, nextItem];

      const nextMax = Math.max(250, ...nextSparse.map((i) => i.number), ulatbansiNextCustomNumber) + 1;
      const ok = await persistUlatbansiOverrides(
        nextSparse,
        existingIdx >= 0 || builtinMatch
          ? `✓ उलटबांसी #${nextItem.number} ("${cleanTitleHi}") संपादित व सभी २५० पदों सहित सहेजा गया!`
          : `✓ नया उलटबांसी पद #${nextItem.number} ("${cleanTitleHi}") जोड़ा व सहेजा गया!`
      );
      if (ok) {
        setEditingIndex(null);
        setEditingId(undefined);
        resetUlatbansiFormFields(builtinMatch ? ulatbansiNextCustomNumber : nextMax);
      }
      return;
    }

    if (isSggsSlot) {
      const chNum = getSggsChapterFromSlotId(selectedSlotId, selectedSggsChapterNum);
      const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === chNum) || SGGS_21_CHAPTERS[0];
      const gurLines = toCleanLinesArray(sggsGurmukhiInput);
      const devLines = toCleanLinesArray(sectionLinesInput);
      const romLines = toCleanLinesArray(sggsRomanInput);
      const trimmedTitleHi = autoCorrectSacredText(stripSmartPasteTags(sectionTitleInput)).trim();

      if (!trimmedTitleHi) {
        setActionError('कृपया पहले "शीर्षक (Title)" लिखें।');
        titleInputRef.current?.focus();
        return;
      }
      if (gurLines.length === 0 && devLines.length === 0 && romLines.length === 0) {
        setActionError('कृपया कम से कम एक लिपि (गुरमुखी, देवनागरी या Roman) में मूलवाणी लिखें।');
        return;
      }

      const parsedAng = parseInt(sggsAngInput.trim(), 10);
      const resolvedAng = Number.isFinite(parsedAng) && parsedAng > 0 ? parsedAng : chMeta.angStart;

      if (editingBuiltinSource && editingId) {
        setIsSaving(true);
        try {
          const parsedShab = sggsShabdarthInput
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .map((l) => {
              const ci = l.indexOf(':');
              if (ci <= 0) return null;
              const word = l.slice(0, ci).trim();
              const rest = l.slice(ci + 1).trim();
              const segs = rest.split('|').map((s) => s.trim());
              const hi = stripSmartPasteTags(segs[0] || '');
              const pb = sanitizePunjabiSacredText(stripSmartPasteTags(segs[1] || ''));
              const en = sanitizeEnglishSacredText(stripSmartPasteTags(segs[2] || ''));
              return word && (hi || pb || en) ? { word, meaning: { hi, pb, en } } : null;
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x));

          const bhHi = stripSmartPasteTags(sectionBhavarthInput).trim();
          const bhPb = sanitizePunjabiSacredText(stripSmartPasteTags(sggsBhavarthPbInput).trim());
          const bhEn = sanitizeEnglishSacredText(stripSmartPasteTags(sectionEnglishInput).trim());

          const overrideRecord: Record<string, unknown> = {
            id: editingId,
            slotNumber: 8,
            chapterNum: chNum,
            ang: resolvedAng,
            title: {
              hi: trimmedTitleHi,
              pb: sanitizePunjabiSacredText(stripSmartPasteTags(sggsTitlePbInput).trim()) || devanagariToGurmukhi(trimmedTitleHi),
              en: stripSmartPasteTags(sggsTitleEnInput).trim() || trimmedTitleHi,
            },
            moolGurmukhi: gurLines.length > 0 ? gurLines : devLines.map((l) => devanagariToGurmukhi(l)),
            moolDevanagari: devLines.length > 0 ? devLines : gurLines.map((l) => gurmukhiToDevanagari(l)),
            moolRoman: romLines.length > 0 ? romLines : devLines.map((l) => devanagariToRoman(l)),
            lines: {
              hi: devLines.length > 0 ? devLines : gurLines.map((l) => gurmukhiToDevanagari(l)),
              pb: gurLines.length > 0 ? gurLines : devLines.map((l) => devanagariToGurmukhi(l)),
              en: romLines.length > 0 ? romLines : devLines.map((l) => devanagariToRoman(l)),
            },
            ...(parsedShab.length > 0 ? { shabdarth: parsedShab } : {}),
            ...(bhHi || bhPb || bhEn ? { bhavarth: { hi: bhHi, pb: bhPb, en: bhEn } } : {}),
            ...(sggsChintanHiInput.trim() || sggsChintanPbInput.trim() || sggsChintanEnInput.trim()
              ? {
                  chintan: {
                    hi: stripSmartPasteTags(sggsChintanHiInput).trim(),
                    pb: sanitizePunjabiSacredText(stripSmartPasteTags(sggsChintanPbInput).trim()),
                    en: sanitizeEnglishSacredText(stripSmartPasteTags(sggsChintanEnInput).trim()),
                  },
                }
              : {}),
            ...(sggsAcharanaHiInput.trim() || sggsAcharanaPbInput.trim() || sggsAcharanaEnInput.trim()
              ? {
                  acharana: {
                    hi: stripSmartPasteTags(sggsAcharanaHiInput).trim(),
                    pb: sanitizePunjabiSacredText(stripSmartPasteTags(sggsAcharanaPbInput).trim()),
                    en: sanitizeEnglishSacredText(stripSmartPasteTags(sggsAcharanaEnInput).trim()),
                  },
                }
              : {}),
            ...(sggsSamarpanHiInput.trim() || sggsSamarpanPbInput.trim() || sggsSamarpanEnInput.trim()
              ? {
                  samarpan: {
                    hi: stripSmartPasteTags(sggsSamarpanHiInput).trim(),
                    pb: sanitizePunjabiSacredText(stripSmartPasteTags(sggsSamarpanPbInput).trim()),
                    en: sanitizeEnglishSacredText(stripSmartPasteTags(sggsSamarpanEnInput).trim()),
                  },
                }
              : {}),
          };

          const res = await updateOrDeleteAnyItem(8, editingId, overrideRecord);
          if (!res.ok) {
            setActionError(res.errorHi || 'बदलाव सहेजने में त्रुटि हुई');
            return;
          }
          refreshStatuses();
          refreshUnifiedSlotState(8);
          setEditingBuiltinSource(false);
          setEditingRawOrder(undefined);
          setEditingId(undefined);
          setEditingIndex(null);
          resetSggsFormFields();
          showSuccessToast(`✓ मूल SGGS वाणी "${trimmedTitleHi}" संपादित व सहेजी गई!`);
        } finally {
          setIsSaving(false);
        }
        return;
      }

      const newEntry: SggsEasyItem = {
        id: editingId || `slot-sggs-${chNum}-${Date.now()}`,
        chapterNum: chNum,
        ang: resolvedAng,
        titleHi: trimmedTitleHi,
        titlePb: stripSmartPasteTags(sggsTitlePbInput).trim(),
        titleEn: stripSmartPasteTags(sggsTitleEnInput).trim(),
        moolGurmukhi: gurLines,
        moolDevanagari: devLines,
        moolRoman: romLines,
        shabdarthLines: stripSmartPasteTags(sggsShabdarthInput).trim(),
        bhavarthHi: stripSmartPasteTags(sectionBhavarthInput).trim(),
        bhavarthPb: stripSmartPasteTags(sggsBhavarthPbInput).trim(),
        bhavarthEn: stripSmartPasteTags(sectionEnglishInput).trim(),
        chintanHi: stripSmartPasteTags(sggsChintanHiInput).trim(),
        chintanPb: stripSmartPasteTags(sggsChintanPbInput).trim(),
        chintanEn: stripSmartPasteTags(sggsChintanEnInput).trim(),
        acharanaHi: stripSmartPasteTags(sggsAcharanaHiInput).trim(),
        acharanaPb: stripSmartPasteTags(sggsAcharanaPbInput).trim(),
        acharanaEn: stripSmartPasteTags(sggsAcharanaEnInput).trim(),
        samarpanHi: stripSmartPasteTags(sggsSamarpanHiInput).trim(),
        samarpanPb: stripSmartPasteTags(sggsSamarpanPbInput).trim(),
        samarpanEn: stripSmartPasteTags(sggsSamarpanEnInput).trim(),
      };

      const nextSggs =
        editingIndex !== null
          ? sggsItemsList.map((item, idx) => (idx === editingIndex ? { ...item, ...newEntry } : item))
          : [...sggsItemsList, newEntry];

      const ok = await persistSggsItems(
        nextSggs,
        editingIndex !== null
          ? `✓ "${trimmedTitleHi}" संपादित व SGGS #${chNum} में सहेजा गया!`
          : `✓ "${trimmedTitleHi}" SGGS #${chNum} (${chMeta.title.hi}) में जोड़ा गया!`
      );
      if (ok) {
        setEditingIndex(null);
        setEditingId(undefined);
        setEditingBuiltinSource(false);
        setEditingRawOrder(undefined);
        resetSggsFormFields();
      }
      return;
    }

    const trimmedTitle = sanitizeSacredText(stripSmartPasteTags(sectionTitleInput)).trim();
    let lines = sanitizeSacredText(stripSmartPasteTags(sectionLinesInput))
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    const bhavarth = sectionBhavarthInput.trim()
      ? enforceCollectivePronouns(sanitizeSacredText(stripSmartPasteTags(sectionBhavarthInput)), 'hi').trim()
      : '';
    const englishTranslation = sectionEnglishInput.trim()
      ? enforceCollectivePronouns(sanitizeEnglishSacredText(stripSmartPasteTags(sectionEnglishInput)), 'en').trim()
      : '';
    const isAudioSlot = selectedSlotId === 'slot-31-audio-library';
    const isVideoSlot = selectedSlotId === 'slot-32-satsang-video';
    const trimmedAudioUrl = sectionAudioUrlInput.trim();

    if (!trimmedTitle) {
      setActionError('कृपया पहले "खंड/अध्याय का शीर्षक" लिखें।');
      titleInputRef.current?.focus();
      return;
    }
    if (isKabirSagarSlot && lines.length === 0) {
      // Derive fallback display lines from Satsang Samvad dialogues so Granth index always validates cleanly
      const derivedLines = ksDialoguesInput.flatMap((d) => {
        const ev = sanitizeSacredText(d.embeddedVerseHi).split('\n').map((l) => l.trim()).filter(Boolean);
        if (ev.length > 0) return ev;
        return d.textHi.trim() ? [sanitizeSacredText(d.textHi).trim()] : [];
      });
      if (derivedLines.length > 0) {
        lines = derivedLines;
      } else if (ksPrasangInput.trim()) {
        lines = [sanitizeSacredText(ksPrasangInput).trim()];
      }
    }
    if ((isAudioSlot || isVideoSlot) && lines.length === 0 && (trimmedAudioUrl || bhavarth)) {
      lines = [bhavarth || trimmedTitle];
    }
    if (lines.length === 0) {
      setActionError(
        isKabirSagarSlot
          ? 'कृपया कम से कम एक संवाद कड़ी (जिज्ञासा/सतगुरु वाणी) या दोहा लिखें।'
          : 'कृपया "मुख्य वाणी/पाठ" बॉक्स में कम से कम एक पंक्ति लिखें।'
      );
      return;
    }

    if (isAudioSlot && trimmedAudioUrl.startsWith('https://')) {
      const pinId = editingId || `slot31_${Date.now()}`;
      pinAudioForOffline({
        id: pinId,
        title: trimmedTitle,
        artist: sanitizeSacredText(sectionAudioArtistInput.trim() || 'पूज्य पंथ श्री हुजूर आचार्य श्री'),
        category: sectionAudioCategoryInput,
        duration: sectionAudioDurationInput.trim() || '05:00',
        mediaUrl: trimmedAudioUrl,
      }).catch(() => {});
    }

    const audioExtra =
      isAudioSlot || isVideoSlot || (selectedSlotId === 'slot-1-nitnem' && trimmedAudioUrl)
        ? {
            ...(isAudioSlot || isVideoSlot ? { mediaType: isVideoSlot ? 'video' : 'audio' } : {}),
            ...(trimmedAudioUrl ? { mediaUrl: trimmedAudioUrl, audioUrl: trimmedAudioUrl } : {}),
            ...(isAudioSlot || isVideoSlot
              ? {
                  artist: sanitizeSacredText(sectionAudioArtistInput.trim() || 'पूज्य पंथ श्री हुजूर आचार्य श्री'),
                  duration: sectionAudioDurationInput.trim() || (isVideoSlot ? 'MP4 सत्संग' : '05:00'),
                  category: isVideoSlot ? 'amritvani' : sectionAudioCategoryInput,
                }
              : {}),
          }
        : undefined;

    let bijakExtra: Record<string, unknown> | undefined;
    if (isBijakSlot || isSakhiSangrahSlot || selectedSlotId === 'slot-1-nitnem') {
      const shabdarthLines = bijakShabdarthInput
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const chintanClean = bijakChintanInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(bijakChintanInput), 'hi').trim()
        : '';
      const acharanaClean = bijakAcharanaInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(bijakAcharanaInput), 'hi').trim()
        : '';
      const samarpanClean = bijakSamarpanInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(bijakSamarpanInput), 'hi').trim()
        : '';
      bijakExtra = {
        ...(selectedSlotId === 'slot-1-nitnem'
          ? {}
          : {
              type: isSakhiSangrahSlot
                ? 'sakhi'
                : BIJAK_11_SECTIONS.find((s) => s.id === bijakSectionIdInput)?.type || 'pada',
            }),
        ...(shabdarthLines.length > 0 ? { shabdarth: shabdarthLines } : {}),
        ...(chintanClean ? { contemplation: chintanClean } : {}),
        ...(acharanaClean ? { practicalApplication: acharanaClean } : {}),
        ...(samarpanClean ? { samarpanPrayer: samarpanClean } : {}),
      };
    }

    let ksExtra: Record<string, unknown> | undefined;
    if (isKabirSagarSlot) {
      const cleanPrasang = ksPrasangInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(ksPrasangInput), 'hi').trim()
        : '';
      const cleanDialogues = ksDialoguesInput
        .filter((d) => d.textHi.trim() || d.embeddedVerseHi.trim())
        .map((d) => {
          const cleanSpeakerHi =
            sanitizeSacredText(d.speakerHi).trim() ||
            (d.role === 'satguru' ? 'सतगुरु कबीर साहेब (सतगुरु वाणी)' : 'धनी धर्मदास साहेब (जिज्ञासा)');
          const cleanTextHi = d.textHi.trim()
            ? enforceCollectivePronouns(autoCorrectSacredText(d.textHi), 'hi').trim()
            : '';
          const evLines = sanitizeSacredText(d.embeddedVerseHi)
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          return {
            role: d.role,
            speaker: {
              hi: cleanSpeakerHi,
              pb: devanagariToGurmukhi(cleanSpeakerHi),
              en: d.role === 'satguru' ? 'Satguru Kabir Saheb (Satguru Vani)' : 'Dhani Dharmadas Saheb / Seeker',
            },
            text: {
              hi: cleanTextHi,
              pb: '',
              en: '',
            },
            ...(evLines.length > 0
              ? {
                  embeddedVerse: {
                    hi: evLines,
                    pb: evLines.map((l) => devanagariToGurmukhi(l)),
                    en: evLines,
                  },
                }
              : {}),
          };
        });
      const cleanDeep = ksDeepInsightInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(ksDeepInsightInput), 'hi').trim()
        : '';
      const cleanDiscipline = ksDailyDisciplineInput.trim()
        ? enforceCollectivePronouns(autoCorrectSacredText(ksDailyDisciplineInput), 'hi').trim()
        : '';

      ksExtra = {
        type: 'katha',
        ...(cleanPrasang ? { prasangPrishthabhumi: cleanPrasang } : {}),
        ...(cleanDialogues.length > 0 ? { dialogues: cleanDialogues } : {}),
        ...(bhavarth || ksSaralBhavarthPbInput.trim() || englishTranslation
          ? {
              saralBhavarth: {
                hi: bhavarth,
                pb: ksSaralBhavarthPbInput.trim() ? sanitizePunjabiSacredText(ksSaralBhavarthPbInput.trim()) : '',
                en: englishTranslation || '',
              },
            }
          : {}),
        ...(cleanDeep ? { deepInsight: cleanDeep } : {}),
        ...(cleanDiscipline
          ? {
              dailyDiscipline: {
                title: { hi: 'हमारा आज का संकल्प', pb: 'ਸਾਡਾ ਅੱਜ ਦਾ ਸੰਕਲਪ', en: 'Our Daily Resolution' },
                actionStep: {
                  hi: cleanDiscipline,
                  pb: '',
                  en: '',
                },
              },
            }
          : {}),
      };
    }

    const isNitnemSlot = selectedSlotId === 'slot-1-nitnem';
    const rawTargetScope: string | undefined = isNitnemSlot
      ? nitnemFormSectionScope
      : isSakhiSangrahSlot
      ? sakhiAngIdInput
      : isBijakSlot
      ? bijakSectionIdInput
      : isKabirSagarSlot
      ? ksSectionIdInput
      : undefined;
    const rawCompositeKey =
      isNitnemSlot && rawTargetScope
        ? getNitnemCompositeKey(rawTargetScope as NitnemSectionScopeId, trimmedTitle)
        : undefined;

    const resolvedNitnemCanonical = isNitnemSlot
      ? (nitnemSelectedStubId
          ? NITNEM_CANONICAL_CHAPTERS.find((c) => c.sectionId === nitnemSelectedStubId)
          : undefined) ||
        matchNitnemChapterStub(
          {
            id: editingId,
            sectionId: rawTargetScope,
            compositeKey: rawCompositeKey,
            title: trimmedTitle,
            order: editingRawOrder,
          },
          rawTargetScope as NitnemSectionScopeId
        )?.canonical
      : undefined;

    const targetScope: string | undefined =
      isNitnemSlot && resolvedNitnemCanonical ? resolvedNitnemCanonical.scope : rawTargetScope;
    const targetCompositeKey =
      isNitnemSlot && targetScope
        ? getNitnemCompositeKey(targetScope as NitnemSectionScopeId, trimmedTitle)
        : rawCompositeKey;
    const effectiveEditingId = isNitnemSlot
      ? editingId || resolvedNitnemCanonical?.sectionId
      : editingId;
    const effectiveOrder =
      editingRawOrder !== undefined
        ? editingRawOrder
        : resolvedNitnemCanonical?.globalOrder;

    const mergedExtra =
      audioExtra || bijakExtra || ksExtra
        ? { ...(audioExtra || {}), ...(bijakExtra || {}), ...(ksExtra || {}) }
        : undefined;

    if (editingBuiltinSource && editingId) {
      setIsSaving(true);
      try {
        const overrideRecord: Record<string, unknown> = {
          id: editingId,
          slotNumber: selectedSlotMeta.slotNumber,
          ...(effectiveOrder !== undefined ? { order: effectiveOrder } : {}),
          ...(targetScope ? { sectionId: targetScope } : {}),
          ...(targetCompositeKey ? { compositeKey: targetCompositeKey } : {}),
          title: {
            hi: trimmedTitle,
            pb: devanagariToGurmukhi(trimmedTitle),
            en: trimmedTitle,
          },
          lines: {
            hi: lines,
            pb: lines.map((l) => devanagariToGurmukhi(l)),
            en: lines,
          },
          ...(bhavarth || ksSaralBhavarthPbInput.trim() || englishTranslation
            ? {
                bhavarth: {
                  hi: bhavarth,
                  pb: ksSaralBhavarthPbInput.trim()
                    ? sanitizePunjabiSacredText(ksSaralBhavarthPbInput.trim())
                    : '',
                  en: englishTranslation || '',
                },
              }
            : {}),
          ...(englishTranslation ? { englishTranslation } : {}),
          ...(mergedExtra || {}),
        };
        const res = await updateOrDeleteAnyItem(
          selectedSlotMeta.slotNumber,
          editingId,
          overrideRecord
        );
        if (!res.ok) {
          setActionError(res.errorHi || 'मूल पाठ सहेजने में त्रुटि हुई');
          return;
        }
        refreshStatuses();
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
        setEditingIndex(null);
        setEditingId(undefined);
        setEditingBuiltinSource(false);
        setEditingRawOrder(undefined);
        setNitnemSelectedStubId('');
        setSectionTitleInput('');
        setSectionLinesInput('');
        setSectionBhavarthInput('');
        setSectionEnglishInput('');
        setSectionAudioUrlInput('');
        setSectionAudioArtistInput('पूज्य पंथ श्री हुजूर आचार्य श्री');
        setSectionAudioDurationInput('05:00');
        setSectionAudioCategoryInput('satsang');
        setBijakShabdarthInput('');
        setBijakChintanInput('');
        setBijakAcharanaInput('');
        setBijakSamarpanInput('');
        setKsPrasangInput('');
        setKsDialoguesInput([
          { role: 'seeker', speakerHi: 'धनी धर्मदास साहेब (जिज्ञासा)', textHi: '', embeddedVerseHi: '' },
          { role: 'satguru', speakerHi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)', textHi: '', embeddedVerseHi: '' },
        ]);
        setKsSaralBhavarthPbInput('');
        setKsDeepInsightInput('');
        setKsDailyDisciplineInput('');
        showSuccessToast(`✓ मूल पाठ "${trimmedTitle}" संपादित व सुरक्षित सहेजा गया!`);
      } finally {
        setIsSaving(false);
      }
      return;
    }

    let nextItems: EasyHindiItem[];
    if (editingIndex !== null) {
      nextItems = itemsList.map((item, idx) =>
        idx === editingIndex
          ? {
              ...item,
              id: effectiveEditingId || item.id,
              ...(effectiveOrder !== undefined ? { order: effectiveOrder } : {}),
              ...(targetScope ? { sectionId: targetScope } : {}),
              ...(targetCompositeKey ? { compositeKey: targetCompositeKey } : {}),
              title: trimmedTitle,
              lines,
              bhavarth: bhavarth || undefined,
              englishTranslation: englishTranslation || undefined,
              ...(mergedExtra ? { extra: { ...(item.extra || {}), ...mergedExtra } } : {}),
            }
          : item
      );
    } else {
      const existingMatchIdx = itemsList.findIndex((it) => {
        if (effectiveEditingId && it.id === effectiveEditingId) return true;
        if (isNitnemSlot && resolvedNitnemCanonical) {
          const itScope = getNitnemItemScope(it);
          const itMatch = matchNitnemChapterStub(
            {
              id: it.id,
              sectionId: it.sectionId,
              compositeKey: it.compositeKey,
              title: it.title,
              order: it.order,
            },
            itScope
          );
          if (itMatch?.canonical.sectionId === resolvedNitnemCanonical.sectionId) {
            return true;
          }
        }
        if (isNitnemSlot && targetCompositeKey) {
          const itComposite = it.compositeKey || getNitnemCompositeKey(getNitnemItemScope(it), it.title);
          return itComposite === targetCompositeKey;
        }
        return false;
      });

      if (existingMatchIdx >= 0) {
        nextItems = itemsList.map((item, idx) =>
          idx === existingMatchIdx
            ? {
                ...item,
                id: effectiveEditingId || item.id,
                ...(effectiveOrder !== undefined ? { order: effectiveOrder } : {}),
                ...(targetScope ? { sectionId: targetScope } : {}),
                ...(targetCompositeKey ? { compositeKey: targetCompositeKey } : {}),
                title: trimmedTitle,
                lines,
                bhavarth: bhavarth || undefined,
                englishTranslation: englishTranslation || undefined,
                ...(mergedExtra ? { extra: { ...(item.extra || {}), ...mergedExtra } } : {}),
              }
            : item
        );
      } else {
        nextItems = [
          ...itemsList,
          {
            ...(effectiveEditingId ? { id: effectiveEditingId } : {}),
            ...(effectiveOrder !== undefined ? { order: effectiveOrder } : {}),
            ...(targetScope ? { sectionId: targetScope } : {}),
            ...(targetCompositeKey ? { compositeKey: targetCompositeKey } : {}),
            title: trimmedTitle,
            lines,
            ...(bhavarth ? { bhavarth } : {}),
            ...(englishTranslation ? { englishTranslation } : {}),
            ...(mergedExtra ? { extra: mergedExtra } : {}),
          },
        ];
      }
    }

    const ok = await persistEasyItems(
      nextItems,
      editingIndex !== null
        ? `✓ "${trimmedTitle}" संपादित, शुद्ध व सहेजा गया!`
        : `✓ "${trimmedTitle}" (${isNitnemSlot && targetCompositeKey ? targetCompositeKey : targetScope || `${nextItems.length} खंड`}) सहेजा गया!`
    );

    if (ok) {
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      setEditingIndex(null);
      setEditingId(undefined);
      setEditingBuiltinSource(false);
      setEditingRawOrder(undefined);
      setNitnemSelectedStubId('');
      setSectionTitleInput('');
      setSectionLinesInput('');
      setSectionBhavarthInput('');
      setSectionEnglishInput('');
      setSectionAudioUrlInput('');
      setSectionAudioArtistInput('पूज्य पंथ श्री हुजूर आचार्य श्री');
      setSectionAudioDurationInput('05:00');
      setSectionAudioCategoryInput('satsang');
      setBijakShabdarthInput('');
      setBijakChintanInput('');
      setBijakAcharanaInput('');
      setBijakSamarpanInput('');
      setKsPrasangInput('');
      setKsDialoguesInput([
        { role: 'seeker', speakerHi: 'धनी धर्मदास साहेब (जिज्ञासा)', textHi: '', embeddedVerseHi: '' },
        { role: 'satguru', speakerHi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)', textHi: '', embeddedVerseHi: '' },
      ]);
      setKsSaralBhavarthPbInput('');
      setKsDeepInsightInput('');
      setKsDailyDisciplineInput('');
    }
  };

  const populateSpecialSlotExtra = (target: EasyHindiItem) => {
    const ex = target.extra || {};
    if (isBijakSlot || isSakhiSangrahSlot || selectedSlotId === 'slot-1-nitnem') {
      if (isBijakSlot && target.sectionId && BIJAK_11_SECTIONS.some((s) => s.id === target.sectionId)) {
        setBijakSectionIdInput(target.sectionId);
      }
      if (isSakhiSangrahSlot) {
        if (target.sectionId && SAKHI_SANGRAH_ANG_METADATA.some((a) => a.id === target.sectionId)) {
          setSakhiAngIdInput(target.sectionId);
        } else {
          setSakhiAngIdInput('ang-1');
        }
      }
      // Shabdarth extraction
      const rawShab = ex.shabdarth;
      if (Array.isArray(rawShab)) {
        setBijakShabdarthInput(
          rawShab
            .map((s) => (typeof s === 'string' ? s : s && typeof s === 'object' ? `${(s as Record<string, unknown>).word || ''} : ${typeof (s as Record<string, unknown>).meaning === 'string' ? (s as Record<string, unknown>).meaning : ((s as Record<string, unknown>).meaning as Record<string, unknown>)?.hi || ''}` : ''))
            .filter(Boolean)
            .join('\n')
        );
      } else if (rawShab && typeof rawShab === 'object' && Array.isArray((rawShab as Record<string, unknown>).hi)) {
        setBijakShabdarthInput(
          ((rawShab as Record<string, unknown>).hi as Array<{ word: string; meaning: string }>)
            .map((p) => `${p.word} : ${p.meaning}`)
            .join('\n')
        );
      } else {
        setBijakShabdarthInput('');
      }
      setBijakChintanInput(readLocTriple(ex.contemplation ?? ex.spiritualEssence ?? ex.chintan).hi);
      setBijakAcharanaInput(readLocTriple(ex.practicalApplication).hi);
      setBijakSamarpanInput(readLocTriple(ex.samarpanPrayer).hi);
      if (selectedSlotId === 'slot-1-nitnem') {
        const bhVal = ex.bhavarth;
        const pbText =
          bhVal && typeof bhVal === 'object' && !Array.isArray(bhVal)
            ? String((bhVal as Record<string, unknown>).pb || '')
            : '';
        setKsSaralBhavarthPbInput(pbText);
      }
    }

    if (isKabirSagarSlot) {
      if (target.sectionId && KABIR_SAGAR_BODHS.some((b) => b.id === target.sectionId)) {
        setKsSectionIdInput(target.sectionId);
      }
      setKsPrasangInput(readLocTriple(ex.prasangPrishthabhumi).hi);
      if (Array.isArray(ex.dialogues) && ex.dialogues.length > 0) {
        setKsDialoguesInput(
          ex.dialogues.map((d) => {
            const dobj = d as Record<string, unknown>;
            const spHi = readLocTriple(dobj.speaker).hi;
            const roleVal =
              dobj.role === 'satguru' || spHi.includes('कबीर') ? ('satguru' as const) : ('seeker' as const);
            const evObj = dobj.embeddedVerse;
            let evHi = '';
            if (Array.isArray(evObj)) evHi = evObj.map(String).join('\n');
            else if (evObj && typeof evObj === 'object' && Array.isArray((evObj as Record<string, unknown>).hi)) {
              evHi = ((evObj as Record<string, unknown>).hi as string[]).join('\n');
            }
            return {
              role: roleVal,
              speakerHi: spHi || (roleVal === 'satguru' ? 'सतगुरु कबीर साहेब (सतगुरु वाणी)' : 'धनी धर्मदास साहेब (जिज्ञासा)'),
              textHi: readLocTriple(dobj.text).hi,
              embeddedVerseHi: evHi,
            };
          })
        );
      } else {
        setKsDialoguesInput([
          { role: 'seeker', speakerHi: 'धनी धर्मदास साहेब (जिज्ञासा)', textHi: '', embeddedVerseHi: '' },
          { role: 'satguru', speakerHi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)', textHi: '', embeddedVerseHi: target.lines.join('\n') },
        ]);
      }
      const saralTriple = readLocTriple(ex.saralBhavarth);
      setKsSaralBhavarthPbInput(saralTriple.pb);
      if (!target.bhavarth && saralTriple.hi) {
        setSectionBhavarthInput(saralTriple.hi);
      }
      setKsDeepInsightInput(readLocTriple(ex.deepInsight).hi);
      if (ex.dailyDiscipline && typeof ex.dailyDiscipline === 'object') {
        const dd = ex.dailyDiscipline as Record<string, unknown>;
        setKsDailyDisciplineInput(readLocTriple(dd.actionStep ?? dd.action).hi);
      } else {
        setKsDailyDisciplineInput('');
      }
    }
  };

  const handleEditLoadedItem = (idx: number) => {
    const target = itemsList[idx];
    if (!target) return;
    setEditingIndex(idx);
    setEditingId(target.id);
    setEditingBuiltinSource(false);
    if (selectedSlotId === 'slot-1-nitnem') {
      const scope = getNitnemItemScope(target);
      setNitnemFormSectionScope(scope);
      const matched = matchNitnemChapterStub(
        {
          id: target.id,
          sectionId: target.sectionId,
          compositeKey: target.compositeKey,
          title: target.title,
          order: target.order,
        },
        scope
      );
      setNitnemSelectedStubId(matched?.canonical.sectionId || '');
      setEditingRawOrder(target.order ?? matched?.canonical.globalOrder);
    } else {
      setEditingRawOrder(target.order);
    }
    setSectionTitleInput(target.title);
    setSectionLinesInput(target.lines.join('\n'));
    setSectionBhavarthInput(target.bhavarth || '');
    setSectionEnglishInput(target.englishTranslation || '');
    const ex = target.extra || {};
    setSectionAudioUrlInput(
      String(ex.mediaUrl || ex.audioUrl || ex.url || ex.src || '')
    );
    setSectionAudioArtistInput(
      String(ex.artist || ex.speakerOrArtist || 'पूज्य पंथ श्री हुजूर आचार्य श्री')
    );
    setSectionAudioDurationInput(String(ex.duration || '05:00'));
    const exCat = String(ex.category || 'satsang');
    setSectionAudioCategoryInput(
      exCat === 'granth' || exCat === 'bhajan' ? exCat : 'satsang'
    );
    populateSpecialSlotExtra(target);
    setActionError(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => titleInputRef.current?.focus(), 120);
  };

  const handleEditUnifiedBuiltinItem = (uItem: SahebSlotItem) => {
    const easyConverted: EasyHindiItem = {
      id: uItem.id,
      order: uItem.order,
      sectionId: uItem.sectionId,
      compositeKey: uItem.compositeKey,
      title: stripSmartPasteTags(uItem.title.hi || uItem.title.pb || uItem.title.en),
      lines: uItem.lines.hi.map((l) => stripSmartPasteTags(l)).filter(Boolean),
      bhavarth: uItem.bhavarth?.hi ? stripSmartPasteTags(uItem.bhavarth.hi) : undefined,
      englishTranslation: uItem.englishTranslation
        ? stripSmartPasteTags(uItem.englishTranslation)
        : uItem.bhavarth?.en
        ? stripSmartPasteTags(uItem.bhavarth.en)
        : undefined,
      extra: {
        ...(uItem.raw || {}),
        ...(uItem.bhavarth ? { bhavarth: uItem.bhavarth } : {}),
        ...(uItem.shabdarth ? { shabdarth: uItem.shabdarth } : {}),
        ...(uItem.chintan ? { contemplation: uItem.chintan } : {}),
      },
    };

    const isNitnemSlot = selectedSlotId === 'slot-1-nitnem';
    const itemScope = isNitnemSlot ? getNitnemItemScope(easyConverted) : undefined;
    setEditingIndex(null);
    setEditingId(uItem.id);
    setEditingBuiltinSource(true);
    setEditingRawOrder(uItem.order);
    if (itemScope) {
      setNitnemFormSectionScope(itemScope);
      const matched = matchNitnemChapterStub(
        {
          id: easyConverted.id,
          sectionId: easyConverted.sectionId,
          compositeKey: easyConverted.compositeKey,
          title: easyConverted.title,
          order: easyConverted.order,
        },
        itemScope
      );
      setNitnemSelectedStubId(matched?.canonical.sectionId || '');
      if (uItem.order === undefined && matched) {
        setEditingRawOrder(matched.canonical.globalOrder);
      }
    }
    setSectionTitleInput(easyConverted.title);
    setSectionLinesInput(easyConverted.lines.join('\n'));
    setSectionBhavarthInput(easyConverted.bhavarth || '');
    setSectionEnglishInput(easyConverted.englishTranslation || '');
    const ex = easyConverted.extra || {};
    setSectionAudioUrlInput(String(ex.mediaUrl || ex.audioUrl || ex.url || ex.src || ''));
    setSectionAudioArtistInput(String(ex.artist || ex.speakerOrArtist || 'पूज्य पंथ श्री हुजूर आचार्य श्री'));
    setSectionAudioDurationInput(String(ex.duration || '05:00'));
    const exCat = String(ex.category || 'satsang');
    setSectionAudioCategoryInput(exCat === 'granth' || exCat === 'bhajan' ? exCat : 'satsang');
    populateSpecialSlotExtra(easyConverted);
    setActionError(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => titleInputRef.current?.focus(), 120);
  };

  const handleDeleteAnyBuiltinItem = async (itemId: string, titleLabel: string) => {
    setIsSaving(true);
    setActionError(null);
    try {
      const res = await updateOrDeleteAnyItem(selectedSlotMeta.slotNumber, itemId, null);
      if (!res.ok) {
        setActionError(res.errorHi || 'हटाने में त्रुटि हुई');
        return;
      }
      if (editingId === itemId) {
        handleCancelEdit();
      }
      const latestRaw = getSlotRawJson(selectedSlotId);
      setJsonInput(latestRaw);
      setItemsList(latestRaw ? parseJsonToEasyItems(latestRaw) : []);
      if (isSggsSlot) {
        setSggsItemsList(latestRaw ? parseSggsJsonToItems(latestRaw, selectedSlotId, selectedSggsChapterNum) : []);
      }
      if (isUlatbansiSlot) {
        setUlatbansiOverridesList(latestRaw ? parseSlot6RawToItems(latestRaw) : []);
      }
      refreshStatuses();
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      showSuccessToast(`🗑️ "${stripSmartPasteTags(titleLabel)}" स्लॉट #${selectedSlotMeta.slotNumber} से स्थायी रूप से हटाया गया!`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestoreAnyBuiltinItem = async (itemId: string) => {
    setIsSaving(true);
    setActionError(null);
    try {
      const res = await restoreBuiltinItem(selectedSlotMeta.slotNumber, itemId);
      if (!res.ok) {
        setActionError(res.errorHi || 'बहाल करने में त्रुटि हुई');
        return;
      }
      if (editingId === itemId) {
        handleCancelEdit();
      }
      refreshStatuses();
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      showSuccessToast('↺ मूल पाठ सफलतापूर्वक बहाल किया गया!');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLoadedItem = async (idx: number) => {
    const target = itemsList[idx];
    const nextItems = itemsList.filter((_, i) => i !== idx);
    const deletedTokens = target
      ? collectRawItemDeletionTokens(
          {
            id: target.id,
            sectionId: target.sectionId,
            compositeKey: target.compositeKey,
            title: target.title,
          },
          selectedSlotId,
          idx
        )
      : [];
    if (editingIndex === idx) {
      setEditingIndex(null);
      setEditingId(undefined);
      setEditingBuiltinSource(false);
      setEditingRawOrder(undefined);
      setSectionTitleInput('');
      setSectionLinesInput('');
      setSectionBhavarthInput('');
      setSectionEnglishInput('');
      setSectionAudioUrlInput('');
    } else if (editingIndex !== null && editingIndex > idx) {
      setEditingIndex(editingIndex - 1);
    }
    await persistEasyItems(
      nextItems,
      target ? `🗑️ "${target.title}" स्थायी रूप से हटाया गया!` : '🗑️ पाठ स्थायी रूप से हटाया गया!',
      deletedTokens
    );
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
  };

  const handleMoveLoadedItem = async (idx: number, direction: -1 | 1) => {
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= itemsList.length) return;
    const cloned = [...itemsList];
    const temp = cloned[idx];
    cloned[idx] = cloned[swapIdx];
    cloned[swapIdx] = temp;
    const normalized = cloned.map((it, i) => ({ ...it, order: i + 1 }));
    await persistEasyItems(normalized, '✓ पाठ का क्रम सफलतापूर्वक व्यवस्थित किया गया!');
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
  };

  const handleSetLoadedItemOrder = async (idx: number, newOrderValue: number) => {
    if (!Number.isFinite(newOrderValue) || newOrderValue < 1) return;
    const nextItems = itemsList.map((it, i) => (i === idx ? { ...it, order: Math.round(newOrderValue) } : it));
    await persistEasyItems(nextItems, `✓ क्रम संख्या #${Math.round(newOrderValue)} पर व्यवस्थित किया गया!`);
    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
  };

  const handleRunSmartPaste = async (
    mode: 'default' | 'force-selected' | 'allow-switch' = 'default',
    conflictMode?: 'prompt' | 'auto-increment' | 'overwrite'
  ) => {
    setActionError(null);
    if (mode === 'default') {
      const mismatch = inspectSmartPasteSlotMismatches(smartPasteInput, selectedSlotId);
      if (mismatch.hasMismatch) {
        setSmartPasteMismatchInfo(mismatch);
        setSmartPasteConflictInfo(null);
        return;
      }
    }
    const effectiveOverwrite = conflictMode === 'overwrite' || overwriteExistingChapter;
    const effectiveAutoInc = conflictMode === 'auto-increment';
    if (!effectiveOverwrite && !effectiveAutoInc) {
      const conflictInfo = inspectSmartPasteChapterConflicts(smartPasteInput, selectedSlotId, {
        forceTargetSlot: mode === 'force-selected',
        slot33SubMode,
      });
      if (conflictInfo.hasConflicts) {
        setSmartPasteConflictInfo(conflictInfo);
        setSmartPasteMismatchInfo(null);
        return;
      }
    }
    setSmartPasteMismatchInfo(null);
    setSmartPasteConflictInfo(null);
    setIsSmartSaving(true);
    try {
      const res = await executeSmartMultiSlotPaste(smartPasteInput, selectedSlotId, {
        forceTargetSlot: mode === 'force-selected',
        slot33SubMode,
        overwriteExistingChapter: effectiveOverwrite,
        autoIncrementChapters: effectiveAutoInc,
      });
      if (!res.ok) {
        setActionError(res.errorHi || 'स्मार्ट पेस्ट सहेजने में त्रुटि हुई।');
        return;
      }
      refreshStatuses();
      const targetAfter = res.slotsTouched[0] || selectedSlotId;
      if (typeof targetAfter === 'string' && targetAfter.startsWith('slot-sggs-')) {
        const ch = Number(targetAfter.replace('slot-sggs-', ''));
        if (ch >= 1 && ch <= 21) setSelectedSggsChapterNum(ch);
      }
      const canonicalTarget = (resolveCanonicalSlotId(targetAfter) as AdminGranthSlotId) || selectedSlotId;
      if (canonicalTarget !== selectedSlotId && ADMIN_GRANTH_SLOTS.some((s) => s.id === canonicalTarget)) {
        setSelectedSlotId(canonicalTarget);
      } else {
        const refreshedRaw = getSlotRawJson(selectedSlotId);
        setJsonInput(refreshedRaw);
        setItemsList(parseJsonToEasyItems(refreshedRaw));
        if (isSggsSlot) setSggsItemsList(parseSggsJsonToItems(refreshedRaw, selectedSlotId, selectedSggsChapterNum));
        if (isUlatbansiSlot) setUlatbansiOverridesList(parseSlot6RawToItems(refreshedRaw));
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      }
      setSmartPasteInput('');
      setShowSmartPasteBox(false);
      showSuccessToast(res.summaryHi);
    } finally {
      setIsSmartSaving(false);
    }
  };

  const handleLoadExistingIntoSmartPaste = () => {
    if (activeTemplateType === 'no_paste') return;
    const rawItems = unifiedSlotItems
      .filter((it) => {
        if (selectedSlotMeta.slotNumber === 33) {
          const entryType = String((it.raw as Record<string, unknown> | undefined)?.entryType || 'sakhi_11step');
          return slot33SubMode === 'quiz' ? entryType === 'quiz' : entryType !== 'quiz';
        }
        return it.source !== 'builtin' || unifiedSlotItems.length <= 25;
      })
      .slice(0, 15)
      .map((it) => (it.raw && typeof it.raw === 'object' ? it.raw : { ...it }));

    const text = serializeSlotRecordsToSmartPaste(selectedSlotMeta.slotNumber, rawItems, slot33SubMode);
    setSmartPasteInput(text);
    setSmartPasteMismatchInfo(null);
    setShowSmartPasteBox(true);
    showSuccessToast(
      rawItems.length > 0
        ? `✓ ${rawItems.length} प्रविष्टियाँ वर्तमान स्लॉट प्रारूप में लोड की गईं`
        : '✓ वर्तमान स्लॉट का रिक्त टेम्पलेट लोड किया गया'
    );
  };

  const handleRecoverNitnemData = async () => {
    setActionError(null);
    handleCancelEdit();
    setItemSearchQuery('');
    setNitnemSectionFilter('all');
    setIsSaving(true);
    try {
      const res = await recoverNitnemSlotData();
      refreshStatuses();
      refreshUnifiedSlotState(1);
      if (selectedSlotId === 'slot-1-nitnem') {
        const refreshedRaw = getSlotRawJson('slot-1-nitnem');
        setJsonInput(refreshedRaw);
        setItemsList(refreshedRaw ? parseJsonToEasyItems(refreshedRaw) : []);
      }
      showSuccessToast(res.messageHi);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? `नितनेम रिकवरी त्रुटि: ${err.message}`
          : 'नितनेम डेटा रिकवर करने में समस्या आई। कृपया पुनः प्रयास करें।'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectCanonicalNitnemChapter = (canonicalSectionId: string) => {
    setActionError(null);
    if (!canonicalSectionId) {
      setNitnemSelectedStubId('');
      if (!editingIndex && !editingBuiltinSource) {
        setEditingId(undefined);
        setEditingRawOrder(undefined);
      }
      return;
    }
    const canonical = NITNEM_CANONICAL_CHAPTERS.find((c) => c.sectionId === canonicalSectionId);
    if (!canonical) return;

    setNitnemSelectedStubId(canonical.sectionId);
    setNitnemFormSectionScope(canonical.scope);

    const existingIdx = nitnemSavedCanonicalIndexMap.get(canonical.sectionId);
    if (existingIdx !== undefined && itemsList[existingIdx]) {
      handleEditLoadedItem(existingIdx);
      showSuccessToast(`✓ अध्याय #${canonical.globalOrder} "${canonical.titleHi}" संपादन हेतु लोड किया गया!`);
      return;
    }

    const builtinMatch = unifiedSlotItems.find(
      (u) => u.source !== 'injected' && u.id === canonical.sectionId
    );
    if (builtinMatch) {
      handleEditUnifiedBuiltinItem(builtinMatch);
      showSuccessToast(`✓ मूल अध्याय #${canonical.globalOrder} "${canonical.titleHi}" पूर्ण वाणी व भावार्थ सहित लोड किया गया!`);
      return;
    }

    if (editingIndex !== null || editingBuiltinSource) {
      setSectionLinesInput('');
      setSectionBhavarthInput('');
      setSectionEnglishInput('');
      setKsSaralBhavarthPbInput('');
      setBijakShabdarthInput('');
      setBijakChintanInput('');
      setSectionAudioUrlInput('');
    }
    setEditingIndex(null);
    setEditingBuiltinSource(false);
    setEditingId(canonical.sectionId);
    setEditingRawOrder(canonical.globalOrder);
    setSectionTitleInput(canonical.titleHi);
  };

  const handleRemoveNitnemDuplicates = async () => {
    if (selectedSlotId !== 'slot-1-nitnem') return;
    setActionError(null);
    const { cleaned, removedCount } = deduplicateNitnemEasyItems(itemsList);
    if (cleaned.length === 0) {
      showSuccessToast('✓ इस स्लॉट में कोई प्रविष्टि मौजूद नहीं है।');
      return;
    }
    const ok = await persistEasyItems(
      cleaned,
      removedCount > 0
        ? `🧹 ${removedCount} डुप्लिकेट प्रविष्टि(याँ) हटाई गईं! अब ${cleaned.length} साफ़ अध्याय अपने सटीक खंडों में व्यवस्थित हैं।`
        : `✓ सभी ${cleaned.length} अध्याय पहले से डुप्लिकेट-मुक्त व अपने सटीक ७ खंडों में व्यवस्थित हैं!`
    );
    if (ok) {
      refreshUnifiedSlotState(1);
    }
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingId(undefined);
    setEditingBuiltinSource(false);
    setEditingRawOrder(undefined);
    setNitnemSelectedStubId('');
    if (isUlatbansiSlot) {
      resetUlatbansiFormFields();
      setActionError(null);
      return;
    }
    if (isSggsSlot) {
      resetSggsFormFields();
      setActionError(null);
      return;
    }
    if (selectedSlotId === 'slot-1-nitnem') {
      setNitnemFormSectionScope(
        nitnemSectionFilter !== 'all' ? getScopeFromCategoryId(nitnemSectionFilter) : 'prabhat'
      );
    }
    setSectionTitleInput('');
    setSectionLinesInput('');
    setSectionBhavarthInput('');
    setSectionEnglishInput('');
    setSectionAudioUrlInput('');
    setSectionAudioArtistInput('पूज्य पंथ श्री हुजूर आचार्य श्री');
    setSectionAudioDurationInput('05:00');
    setSectionAudioCategoryInput('satsang');
    setBijakShabdarthInput('');
    setBijakChintanInput('');
    setBijakAcharanaInput('');
    setBijakSamarpanInput('');
    setSakhiAngIdInput('ang-1');
    setSakhiAngSearchQuery('');
    setKsPrasangInput('');
    setKsDialoguesInput([
      { role: 'seeker', speakerHi: 'धनी धर्मदास साहेब (जिज्ञासा)', textHi: '', embeddedVerseHi: '' },
      { role: 'satguru', speakerHi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)', textHi: '', embeddedVerseHi: '' },
    ]);
    setKsSaralBhavarthPbInput('');
    setKsDeepInsightInput('');
    setKsDailyDisciplineInput('');
    setActionError(null);
  };

  const handleInject = async () => {
    setActionError(null);
    if (activeTemplateType === 'no_paste') {
      setActionError(
        activeNoPasteNote?.descriptionHi ||
          `स्लॉट #${selectedSlotMeta.slotNumber} एक रीड-ओनली / इंटरैक्टिव टूल (no_paste) है; इसमें स्टैटिक डेटा नहीं सहेजा जाता।`
      );
      return;
    }
    if (cmsMode === 'easy') {
      if (isUlatbansiSlot) {
        if (sectionTitleInput.trim() && sectionLinesInput.trim()) {
          await handleAddOrUpdateSection();
          return;
        }
        if (ulatbansiOverridesList.length === 0) {
          await clearSlotInjectedItemsKeepingTombstones('slot-6-ulatbaasi', '', 0, []);
          refreshStatuses();
          refreshUnifiedSlotState(6);
          showSuccessToast('✓ स्लॉट #6 सहेजा गया');
          return;
        }
        await persistUlatbansiOverrides(
          ulatbansiOverridesList,
          `✓ स्लॉट #6 (${selectedSlotMeta.label}) ग्लोबल ऐप व 3D क्विज़ में सहेजा गया!`
        );
        return;
      }
      if (isSggsSlot) {
        if (
          sectionTitleInput.trim() &&
          (sectionLinesInput.trim() || sggsGurmukhiInput.trim() || sggsRomanInput.trim())
        ) {
          await handleAddOrUpdateSection();
          return;
        }
        if (sggsItemsList.length === 0) {
          await clearSlotInjectedItemsKeepingTombstones(selectedSlotId, '', 0, []);
          refreshStatuses();
          refreshUnifiedSlotState(8);
          showSuccessToast(`✓ ${selectedSlotMeta.label} सहेजा गया (रिक्त)`);
          return;
        }
        await persistSggsItems(
          sggsItemsList,
          `✓ ${selectedSlotMeta.label} ग्लोबल ऐप में सहेजा व लागू किया गया!`
        );
        return;
      }
      // If user typed something in the form boxes and pressed Publish directly, include it cleanly
      if (
        sectionTitleInput.trim() &&
        (sectionLinesInput.trim() ||
          ((selectedSlotId === 'slot-31-audio-library' || selectedSlotId === 'slot-32-satsang-video') &&
            sectionAudioUrlInput.trim()) ||
          (isKabirSagarSlot && ksDialoguesInput.some((d) => d.textHi.trim() || d.embeddedVerseHi.trim())))
      ) {
        await handleAddOrUpdateSection();
        return;
      }
      if (itemsList.length === 0) {
        await clearSlotInjectedItemsKeepingTombstones(selectedSlotId, '', 0, []);
        refreshStatuses();
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
        showSuccessToast(`✓ #${selectedSlotMeta.slotNumber} सहेजा गया (रिक्त)`);
        return;
      }
      await persistEasyItems(
        itemsList,
        `✓ #${selectedSlotMeta.slotNumber} (${selectedSlotMeta.label}) शुद्ध होकर ग्लोबल ऐप में सहेजा गया!`
      );
      return;
    }

    const cleanRawInput = sanitizeRawPayloadTags(jsonInput);
    const valResult = validateAdminSlotJson(cleanRawInput);
    if (!valResult.valid) {
      setActionError(valResult.errorHi || valResult.errorEn || 'अमान्य JSON डेटा संरचना');
      return;
    }

    setIsSaving(true);
    try {
      let sanitizedPayload = cleanRawInput;
      if (isUlatbansiSlot) {
        const parsedUb = parseSlot6RawToItems(cleanRawInput);
        if (parsedUb.length > 0) {
          sanitizedPayload = compileSlot6ItemsToJson(parsedUb);
        }
      } else if (isSggsSlot) {
        const parsedSggs = parseSggsJsonToItems(cleanRawInput, selectedSlotId, selectedSggsChapterNum);
        if (parsedSggs.length > 0) {
          sanitizedPayload = compileSggsItemsToJson(parsedSggs, selectedSlotId, selectedSggsChapterNum);
        }
      } else {
        const parsedEasy = parseJsonToEasyItems(cleanRawInput);
        sanitizedPayload =
          parsedEasy.length > 0 ? compileEasyItemsToJson(parsedEasy, selectedSlotId) : cleanRawInput;
      }

      const result = await injectSlotJson(selectedSlotId, sanitizedPayload);
      if (!result.ok) {
        setActionError(result.errorHi || result.errorEn || 'डेटा सेव करने में त्रुटि हुई');
        return;
      }
      setJsonInput(sanitizedPayload);
      setItemsList(parseJsonToEasyItems(sanitizedPayload));
      if (isUlatbansiSlot) {
        setUlatbansiOverridesList(parseSlot6RawToItems(sanitizedPayload));
      }
      if (isSggsSlot) {
        setSggsItemsList(parseSggsJsonToItems(sanitizedPayload, selectedSlotId, selectedSggsChapterNum));
      }
      refreshStatuses();
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      showSuccessToast(
        result.offlineSaved
          ? `✓ #${selectedSlotMeta.slotNumber} (${selectedSlotMeta.label}) ऑफ़लाइन सहेजा गया! इंटरनेट चालू होते ही पब्लिक क्लाउड में सिंक होगा।`
          : `✓ #${selectedSlotMeta.slotNumber} (${selectedSlotMeta.label}) सफलतापूर्वक सहेजा गया!`
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportJsonBackup = async () => {
    if (isBackingUp) return;
    setActionError(null);
    setIsBackingUp(true);
    try {
      const stats = await downloadFullSahebWorldBackup();
      setBackupStats(stats);
      const toast =
        language === 'pb'
          ? `✓ ਪੂਰਾ ਬੈਕਅੱਪ saheb-world-backup.json ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ! (${stats.slotsCount} ਸਲੋਟ, ${stats.nitnemChaptersCount} ਨਿਤਨੇਮ, ${stats.imagesCount} ਤਸਵੀਰਾਂ)`
          : language === 'en'
          ? `✓ Full backup saheb-world-backup.json downloaded! (${stats.slotsCount} slots, ${stats.nitnemChaptersCount} Nitnem chapters, ${stats.imagesCount} images)`
          : `✓ संपूर्ण डेटा बैकअप saheb-world-backup.json डाउनलोड हो गया! (${stats.slotsCount} स्लॉट्स, ${stats.nitnemChaptersCount} नितनेम अध्याय, ${stats.imagesCount} चित्र)`;
      showSuccessToast(toast);
    } catch {
      setActionError(
        language === 'pb'
          ? 'ਬੈਕਅੱਪ ਫ਼ਾਈਲ ਬਣਾਉਣ ਵਿੱਚ ਗਲਤੀ ਆਈ।'
          : language === 'en'
          ? 'Failed to generate backup JSON file.'
          : 'बैकअप JSON फ़ाइल तैयार करने में त्रुटि हुई।'
      );
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleImportJsonBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setActionError(null);
    setIsRestoringBackup(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const rawText = String(event.target?.result || '');
        const result = await restoreFullSahebWorldBackup(rawText, selectedSlotId);
        if (!result.ok) {
          setActionError(
            language === 'pb'
              ? result.errorPb || result.errorHi || 'ਬੈਕਅੱਪ ਰੀਸਟੋਰ ਕਰਨ ਵਿੱਚ ਗਲਤੀ ਆਈ।'
              : language === 'en'
              ? result.errorEn || 'Failed to restore backup file.'
              : result.errorHi || 'बैकअप फ़ाइल रिस्टोर करने में त्रुटि हुई।'
          );
          return;
        }

        refreshStatuses();
        refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
        const existingRaw = getSlotRawJson(selectedSlotId);
        setJsonInput(existingRaw);
        setItemsList(parseJsonToEasyItems(existingRaw));
        if (isUlatbansiSlot) {
          setUlatbansiOverridesList(parseSlot6RawToItems(existingRaw));
        }
        if (isSggsSlot) {
          setSggsItemsList(parseSggsJsonToItems(existingRaw, selectedSlotId, selectedSggsChapterNum));
        }
        getBackupPreviewCounts().then(setBackupStats).catch(() => {});

        showSuccessToast(
          language === 'pb'
            ? result.messagePb
            : language === 'en'
            ? result.messageEn
            : result.messageHi
        );
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err || 'Malformed JSON');
        setActionError(
          language === 'pb'
            ? `ਬੈਕਅੱਪ ਰੀਸਟੋਰ ਗਲਤੀ: ${reason}`
            : language === 'en'
            ? `Backup restore error: ${reason}`
            : `बैकअप रिस्टोर त्रुटि: ${reason}`
        );
      } finally {
        setIsRestoringBackup(false);
      }
    };
    reader.onerror = () => {
      setIsRestoringBackup(false);
      setActionError(
        language === 'pb'
          ? 'ਫ਼ਾਈਲ ਪੜ੍ਹਨ ਵਿੱਚ ਗਲਤੀ ਆਈ।'
          : language === 'en'
          ? 'Could not read the selected file.'
          : 'चयनित फ़ाइल पढ़ने में त्रुटि हुई।'
      );
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleResetToBundledBackup = async () => {
    if (isRestoringBackup || isBackingUp) return;
    setActionError(null);
    setIsRestoringBackup(true);
    try {
      const result = await resetToBundledBackup();
      if (!result.ok) {
        setActionError(
          language === 'pb'
            ? result.errorPb || result.errorHi || 'ਬੈਕਅੱਪ ਰੀਸੈੱਟ ਕਰਨ ਵਿੱਚ ਗਲਤੀ ਆਈ।'
            : language === 'en'
            ? result.errorEn || 'Failed to reset to bundled backup.'
            : result.errorHi || 'बंडल किए गए बैकअप पर लौटने में त्रुटि हुई।'
        );
        return;
      }
      refreshStatuses();
      refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
      const existingRaw = getSlotRawJson(selectedSlotId);
      setJsonInput(existingRaw);
      setItemsList(parseJsonToEasyItems(existingRaw));
      if (isUlatbansiSlot) {
        setUlatbansiOverridesList(parseSlot6RawToItems(existingRaw));
      }
      if (isSggsSlot) {
        setSggsItemsList(parseSggsJsonToItems(existingRaw, selectedSlotId, selectedSggsChapterNum));
      }
      getBackupPreviewCounts().then(setBackupStats).catch(() => {});
      showSuccessToast(
        language === 'pb'
          ? result.messagePb
          : language === 'en'
          ? result.messageEn
          : result.messageHi
      );
    } catch {
      setActionError(
        language === 'pb'
          ? 'ਬੈਕਅੱਪ ਰੀਸੈੱਟ ਕਰਨ ਵਿੱਚ ਗਲਤੀ ਆਈ।'
          : language === 'en'
          ? 'Failed to reset to bundled backup.'
          : 'बंडल किए गए बैकअप पर लौटने में त्रुटि हुई।'
      );
    } finally {
      setIsRestoringBackup(false);
    }
  };

  const modalContent = (
    <div
      className="saheb-modal-backdrop animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.accentGold,
          color: theme.textPrimary,
          maxWidth: injectorViewMode === 'mini_editor' ? '1240px' : '720px',
        }}
        className={`saheb-modal-dialog ${injectorViewMode === 'mini_editor' ? 'sm:max-w-6xl' : 'sm:max-w-3xl'} border-2 shadow-2xl`}
      >
        {/* Slim Single-Line Top Bar */}
        <div
          style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
          className="px-3 sm:px-5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <h2
              style={{ color: theme.sacredMaroon }}
              className="text-xs sm:text-sm font-black font-serif leading-tight truncate"
            >
              {language === 'pb'
                ? `ਪ੍ਰਸ਼ਾਸਕ ਟੂਲ — ਸਤਗੁਰੂ ਸਾਹੇਬ ਐਡਮਿਨ ਪੈਨਲ (${totalSlots} ਸਲੋਟ)`
                : language === 'en'
                ? `Admin Tools — Satguru Saheb Admin Panel (${totalSlots} Slots)`
                : `प्रशासक टूल — सतगुरु साहेब एडमिन पैनल (Authorized) (${totalSlots} स्लॉट्स)`}
            </h2>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
              Live + IndexedDB
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
            {/* Live HI / PA / EN Switcher directly in Admin Injector Top Bar */}
            <div
              className="flex items-center rounded-lg border overflow-hidden shrink-0"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
              aria-label="Admin Language Switcher"
            >
              {([
                { id: 'hi', label: 'HI' },
                { id: 'pb', label: 'ਪੰ' },
                { id: 'en', label: 'EN' },
              ] as const).map((langOpt) => (
                <button
                  key={langOpt.id}
                  type="button"
                  onClick={() => setAppLanguage(langOpt.id)}
                  className={`px-2 py-1 text-[10px] font-black font-serif transition cursor-pointer ${
                    language === langOpt.id
                      ? 'bg-[#8B2500] text-white'
                      : 'hover:bg-amber-500/15'
                  }`}
                  style={{ color: language === langOpt.id ? '#FFFFFF' : theme.textPrimary }}
                  title={`Switch language to ${langOpt.id.toUpperCase()}`}
                >
                  {langOpt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              id="admin-download-backup-btn"
              onClick={handleExportJsonBackup}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold font-serif transition cursor-pointer flex items-center gap-1 shadow-xs"
            >
              <Download className="w-3 h-3 shrink-0" />
              <span className="hidden xs:inline">📥 Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold font-serif transition cursor-pointer flex items-center gap-1 shadow-xs"
              title="Admin Logout"
            >
              <LogOut className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">{language === 'pb' ? 'ਲੌਗ-ਆਉਟ' : language === 'en' ? 'Logout' : 'लॉग-आउट'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg, color: theme.sacredMaroon }}
              className="min-h-[34px] px-3 py-1.5 rounded-lg border text-xs font-bold font-serif flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Back' : 'वापस जाएं'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="saheb-modal-body space-y-4 custom-scrollbar">
          {toastMessage && (
            <div className="space-y-1.5">
              <div className="p-3 rounded-xl border border-emerald-600/40 bg-emerald-600/12 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-bold font-serif flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{toastMessage}</span>
              </div>
              <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/12 text-amber-950 dark:text-amber-200 text-xs font-serif leading-relaxed flex items-start gap-2 shadow-xs">
                <span className="text-base shrink-0">💡</span>
                <span>फोन पर तुरंत सेव हो गया है। इसे APK व सभी साधकों के लिए स्थायी बनाने हेतु '📥 डेटा बैकअप डाउनलोड करें' दबाकर GitHub के src/data/saheb-world-backup.json में अपलोड करें।</span>
              </div>
            </div>
          )}

          {actionError && (
            <div className="p-2.5 rounded-xl border border-red-600/40 bg-red-500/10 text-red-900 dark:text-red-200 text-xs font-bold font-serif flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Top Mode Switcher: Mini Duplicate Editor (Pre-Loaded) vs Classic Smart Paste & Tools */}
          <div
            className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl border"
            style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
          >
            <button
              type="button"
              onClick={() => setInjectorViewMode('mini_editor')}
              className={`flex-1 min-w-[200px] min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-black font-serif transition cursor-pointer flex items-center justify-center gap-1.5 ${
                injectorViewMode === 'mini_editor'
                  ? 'bg-[#8B2500] text-white shadow-xs'
                  : 'hover:bg-amber-500/10'
              }`}
              style={{ color: injectorViewMode === 'mini_editor' ? '#FFFFFF' : theme.textPrimary }}
            >
              <span>📚 Mini Duplicate Editor (Pre-Loaded)</span>
            </button>
            <button
              type="button"
              onClick={() => setInjectorViewMode('classic_tools')}
              className={`flex-1 min-w-[200px] min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-black font-serif transition cursor-pointer flex items-center justify-center gap-1.5 ${
                injectorViewMode === 'classic_tools'
                  ? 'bg-[#8B2500] text-white shadow-xs'
                  : 'hover:bg-amber-500/10'
              }`}
              style={{ color: injectorViewMode === 'classic_tools' ? '#FFFFFF' : theme.textPrimary }}
            >
              <span>✨ Classic Smart Paste & Tools</span>
            </button>
          </div>

          {injectorViewMode === 'mini_editor' && (
            <MiniDuplicateSahebEditor
              language={language}
              initialSlotId={selectedSlotId}
              onSlotChanged={(slotId) => setSelectedSlotId(slotId)}
              onNotify={(msg, isErr) => {
                if (isErr) {
                  setActionError(msg);
                } else {
                  setActionError(null);
                  setToastMessage(msg);
                  window.setTimeout(() => setToastMessage(null), 3500);
                }
              }}
            />
          )}

          {injectorViewMode === 'classic_tools' && (
          <>
          {/* Collapsible Publish to GitHub (Permanent APK Sync) Panel */}
          <div
            id="admin-github-publish-panel"
            style={{
              backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.85)' : '#F8FAFC',
              borderColor: '#0EA5E9',
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 space-y-3 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsGitHubPanelExpanded((v) => !v)}
                className="flex items-center gap-2 text-left cursor-pointer min-w-0 flex-1"
              >
                <Github className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="text-xs sm:text-sm font-black font-serif text-sky-950 dark:text-sky-200 truncate">
                  Publish to GitHub (Permanent APK Sync)
                </span>
                {isGitHubPanelExpanded ? (
                  <ChevronUp className="w-4 h-4 text-sky-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-sky-600 shrink-0" />
                )}
              </button>

              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    githubConfig.token.trim()
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
                  }`}
                >
                  {githubConfig.token.trim() ? 'Token Saved' : 'Token Needed'}
                </span>
                <button
                  type="button"
                  disabled={isPublishingGitHub}
                  onClick={async () => {
                    setGithubPublishBanner(null);
                    setIsPublishingGitHub(true);
                    try {
                      const savedCfg = saveGitHubSyncConfig(githubConfig);
                      setGithubConfig(savedCfg);
                      const jsonStr = exportAllAdminOverridesJsonString();
                      const res = await publishAdminOverridesToGitHub(savedCfg, jsonStr);
                      if (res.ok) {
                        setGithubPublishBanner({
                          type: 'success',
                          text: res.message,
                          commitUrl: res.commitUrl,
                        });
                      } else {
                        setGithubPublishBanner({
                          type: 'error',
                          text: res.error || res.message,
                        });
                        setIsGitHubPanelExpanded(true);
                      }
                    } finally {
                      setIsPublishingGitHub(false);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold font-serif flex items-center gap-1 shadow-xs transition cursor-pointer disabled:opacity-60"
                >
                  {isPublishingGitHub ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : (
                    <Github className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{isPublishingGitHub ? 'Publishing...' : 'Publish to GitHub'}</span>
                </button>
              </div>
            </div>

            {githubPublishBanner && (
              <div
                className={`p-3 rounded-xl border text-xs font-serif flex items-start justify-between gap-2 ${
                  githubPublishBanner.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-900 dark:text-emerald-200 font-bold'
                    : 'bg-red-500/12 border-red-500/40 text-red-900 dark:text-red-200 font-bold'
                }`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  {githubPublishBanner.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span className="leading-relaxed">{githubPublishBanner.text}</span>
                </div>
                {githubPublishBanner.commitUrl && (
                  <a
                    href={githubPublishBanner.commitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] underline shrink-0"
                  >
                    <span>View Commit</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {isGitHubPanelExpanded && (
              <div className="space-y-3 pt-2 border-t border-sky-500/25">
                <p className="text-[11px] font-serif opacity-85 leading-relaxed">
                  Save all local slot overrides (Slots #1–#60) directly into{' '}
                  <code className="font-mono font-bold">src/data/admin_overrides.json</code> on GitHub so every future web & Android APK build includes your latest edits automatically.
                </p>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold font-serif">
                    GitHub Personal Access Token (PAT)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <KeyRound className="w-3.5 h-3.5 text-sky-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        autoComplete="off"
                        value={githubConfig.token}
                        onChange={(e) =>
                          setGithubConfig((prev) => ({ ...prev, token: e.target.value }))
                        }
                        placeholder="ghp_..."
                        style={{
                          backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="w-full min-h-[38px] pl-8 pr-3 py-1.5 rounded-xl border text-xs font-mono outline-none focus:ring-2 focus:ring-sky-500/40"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const saved = saveGitHubSyncConfig(githubConfig);
                        setGithubConfig(saved);
                        setGithubTokenNotice(
                          saved.token
                            ? '✓ Token saved locally in browser storage.'
                            : 'Token cleared.'
                        );
                        setTimeout(() => setGithubTokenNotice(null), 3000);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif cursor-pointer"
                    >
                      Save Token
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const cleared = clearGitHubToken();
                        setGithubConfig(cleared);
                        setGithubTokenNotice('Token cleared from localStorage.');
                        setTimeout(() => setGithubTokenNotice(null), 3000);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-300 text-xs font-bold font-serif cursor-pointer"
                    >
                      Clear Token
                    </button>
                  </div>
                  {githubTokenNotice && (
                    <p className="text-[11px] font-bold font-serif text-emerald-700 dark:text-emerald-300">
                      {githubTokenNotice}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold font-serif">
                      Repository Owner
                    </label>
                    <input
                      type="text"
                      value={githubConfig.owner}
                      onChange={(e) => {
                        const next = { ...githubConfig, owner: e.target.value };
                        setGithubConfig(next);
                        saveGitHubSyncConfig(next);
                      }}
                      style={{
                        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-mono outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold font-serif">
                      Repository Name
                    </label>
                    <input
                      type="text"
                      value={githubConfig.repo}
                      onChange={(e) => {
                        const next = { ...githubConfig, repo: e.target.value };
                        setGithubConfig(next);
                        saveGitHubSyncConfig(next);
                      }}
                      style={{
                        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-mono outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold font-serif">Branch</label>
                    <input
                      type="text"
                      value={githubConfig.branch}
                      onChange={(e) => {
                        const next = { ...githubConfig, branch: e.target.value };
                        setGithubConfig(next);
                        saveGitHubSyncConfig(next);
                      }}
                      style={{
                        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-mono outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold font-serif">
                      Target File Path
                    </label>
                    <input
                      type="text"
                      value={githubConfig.filePath}
                      onChange={(e) => {
                        const next = { ...githubConfig, filePath: e.target.value };
                        setGithubConfig(next);
                        saveGitHubSyncConfig(next);
                      }}
                      style={{
                        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-mono outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isPublishingGitHub}
                    onClick={async () => {
                      setGithubPublishBanner(null);
                      setIsPublishingGitHub(true);
                      try {
                        const savedCfg = saveGitHubSyncConfig(githubConfig);
                        setGithubConfig(savedCfg);
                        const jsonStr = exportAllAdminOverridesJsonString();
                        const res = await publishAdminOverridesToGitHub(savedCfg, jsonStr);
                        if (res.ok) {
                          setGithubPublishBanner({
                            type: 'success',
                            text: res.message,
                            commitUrl: res.commitUrl,
                          });
                        } else {
                          setGithubPublishBanner({
                            type: 'error',
                            text: res.error || res.message,
                          });
                        }
                      } finally {
                        setIsPublishingGitHub(false);
                      }
                    }}
                    className="flex-1 min-w-[180px] min-h-[40px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {isPublishingGitHub ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : (
                      <Github className="w-4 h-4 shrink-0" />
                    )}
                    <span>{isPublishingGitHub ? 'Publishing to GitHub...' : 'Publish to GitHub'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const jsonStr = exportAllAdminOverridesJsonString();
                        const blob = new Blob([jsonStr], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'admin_overrides.json';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                        setToastMessage('✓ admin_overrides.json डाउनलोड हो गया!');
                        window.setTimeout(() => setToastMessage(null), 3000);
                      } catch (err) {
                        setActionError(
                          `✗ डाउनलोड त्रुटि: ${err instanceof Error ? err.message : String(err)}`
                        );
                      }
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download admin_overrides.json</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Consolidated Authorized Admin Panel (Darshan Portrait + Media Studio + Auth Controls) */}
          <div
            id="admin-tools-authorized-panel"
            style={{
              backgroundColor: isDarkMode ? '#1E293B' : '#ECFDF5',
              borderColor: '#10B981',
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 space-y-3 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsAuthorizedPanelExpanded((v) => !v)}
                className="flex items-center gap-2 text-left cursor-pointer min-w-0 flex-1"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span style={{ color: isDarkMode ? '#6EE7B7' : '#059669' }} className="text-xs sm:text-sm font-black font-serif truncate">
                  👑 सतगुरु साहेब एडमिन पैनल (Authorized)
                </span>
                {isAuthorizedPanelExpanded ? (
                  <ChevronUp className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                  {isFirebaseAdminVerified() ? '☁️ Cloud Active' : '🔐 PIN Active'}
                </span>
                {!isFirebaseAdminVerified() && (
                  <button
                    type="button"
                    disabled={isGoogleAdminLinking}
                    onClick={handleAdminGoogleLink}
                    className="px-2 py-0.5 rounded-lg border border-amber-600/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-950 dark:text-amber-200 text-[10px] font-bold font-serif cursor-pointer flex items-center gap-1"
                  >
                    <Cloud className="w-3 h-3 shrink-0" />
                    <span>{isGoogleAdminLinking ? 'लिंक...' : 'Google लिंक'}</span>
                  </button>
                )}
              </div>
            </div>

            {adminNotice && (
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-center text-amber-950 dark:text-amber-200">
                {adminNotice}
              </div>
            )}

            {isAuthorizedPanelExpanded && (
              <div className="space-y-3">
                <p className="text-xs font-serif leading-relaxed" style={{ color: theme.textSecondary }}>
                  {language === 'pb'
                    ? 'ਤੁਸੀਂ ਅਧਿਕਾਰਤ ਐਡਮਿਨ ਵਜੋਂ ਪ੍ਰਮਾਣਿਤ ਹੋ। ਸਲਾਟ-੧੪ ਪਾਵਨ ਦਰਸ਼ਨ ਸਰੂਪ, ਮੀਡੀਆ ਸਟੂਡੀਓ ਤੇ ਕਲਾਉਡ ਸਿੰਕ ਇੱਥੇ ਇੱਕੋ ਥਾਂ ਉਪਲਬਧ ਹਨ।'
                    : language === 'en'
                    ? 'You are authenticated as Authorized Admin. Slot 14 Darshan Portrait, Media Studio, and Cloud Controls are unified here.'
                    : 'आप अधिकृत एडमिन के रूप में प्रमाणित हैं। स्लॉट-१४ पावन दर्शन स्वरूप, पवित्र मीडिया स्टूडियो एवं संपूर्ण प्रबंधन यहाँ एक ही स्थान पर सक्रिय है।'}
                </p>

                {/* Admin-Only Darshan Swaroop Manager (Slot #14 Portrait) */}
                <div className="p-3 rounded-xl border border-emerald-500/30 bg-white/75 dark:bg-zinc-900/75 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black font-serif text-emerald-900 dark:text-emerald-300">
                      🖼️ पावन दर्शन स्वरूप प्रबंधन (Slot #14 Darshan Settings)
                    </span>
                  </div>

                  {portraitState.imageData && (
                    <div className="flex items-center gap-3">
                      <img
                        src={portraitState.imageData}
                        alt="Current Darshan Portrait"
                        className={`w-14 h-16 rounded-lg border border-amber-500/40 bg-stone-900 ${portraitState.objectFit === 'cover' ? 'object-cover' : 'object-contain'}`}
                      />
                      <div className="flex-1 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdminObjectFit('contain')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                            portraitState.objectFit === 'contain'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-stone-300 dark:border-zinc-700'
                          }`}
                        >
                          पूर्ण चित्र (Contain)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminObjectFit('cover')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                            portraitState.objectFit === 'cover'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-stone-300 dark:border-zinc-700'
                          }`}
                        >
                          फ़्रेम भरें (Cover)
                        </button>
                      </div>
                    </div>
                  )}

                  <input
                    ref={darshanInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    onChange={handleAdminPortraitUpload}
                    className="hidden"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isUploadingPortrait}
                      onClick={() => darshanInputRef.current?.click()}
                      className="flex-1 min-h-[40px] py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold font-serif transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingPortrait ? 'अपलोड...' : portraitState.imageData ? 'पावन चित्र बदलें' : 'पावन चित्र अपलोड करें'}</span>
                    </button>

                    {portraitState.imageData && (
                      <button
                        type="button"
                        onClick={handleAdminResetPortrait}
                        className="min-h-[40px] py-2 px-3 rounded-xl border border-stone-300 dark:border-zinc-700 text-xs font-bold font-serif hover:bg-black/5 transition cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>डिफ़ॉल्ट चित्र पर लौटें</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Unified Admin Media Studio (Images, Audio & Video) */}
                <div className="p-3 rounded-xl border border-emerald-500/30 bg-white/75 dark:bg-zinc-900/75 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-black font-serif text-emerald-900 dark:text-emerald-300">
                      📡 पावन मीडिया अपलोड स्टूडियो (Admin-Only)
                    </span>
                    <span className="text-[10px] font-mono opacity-75">
                      🖼️ {studioItems.filter((i) => i.mediaType === 'image').length} • 🎵 {studioItems.filter((i) => i.mediaType === 'audio').length} • 🎬 {studioItems.filter((i) => i.mediaType === 'video').length}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'image' as SacredMediaType, label: '🖼️ छवि (Image)', icon: ImageIcon },
                      { id: 'audio' as SacredMediaType, label: '🎵 ऑडियो', icon: Music },
                      { id: 'video' as SacredMediaType, label: '🎬 वीडियो', icon: Video },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setStudioTab(tab.id);
                          setStudioFile(null);
                          setStudioUrl('');
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                          studioTab === tab.id
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'border-stone-300 dark:border-zinc-700 hover:bg-black/5'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleStudioPublish} className="space-y-2">
                    <input
                      type="text"
                      required
                      value={studioTitle}
                      onChange={(e) => setStudioTitle(e.target.value)}
                      placeholder={
                        studioTab === 'image'
                          ? 'छवि का शीर्षक (उदा. मगहर पावन धाम)'
                          : studioTab === 'audio'
                          ? 'ऑडियो का शीर्षक (उदा. संध्या आरती)'
                          : 'वीडियो का शीर्षक (उदा. कबीर वाणी सत्संग)'
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-bold outline-none"
                      style={{ color: theme.textPrimary }}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-emerald-600/50 text-[11px] font-bold cursor-pointer hover:bg-emerald-500/10 truncate">
                        <Upload className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {studioFile
                            ? studioFile.name
                            : studioTab === 'image'
                            ? 'छवि चुनें'
                            : studioTab === 'audio'
                            ? 'MP3 चुनें'
                            : 'MP4 चुनें'}
                        </span>
                        <input
                          type="file"
                          accept={
                            studioTab === 'image'
                              ? 'image/jpeg,image/png,image/webp,image/*'
                              : studioTab === 'audio'
                              ? 'audio/*,.mp3,.wav,.m4a'
                              : 'video/mp4,video/webm,video/*'
                          }
                          onChange={(e) => setStudioFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>

                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950">
                        <Link2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <input
                          type="text"
                          value={studioUrl}
                          onChange={(e) => setStudioUrl(e.target.value)}
                          placeholder={studioTab === 'video' ? 'YouTube लिंक / URL' : 'या HTTPS लिंक...'}
                          className="w-full text-[11px] bg-transparent outline-none"
                          style={{ color: theme.textPrimary }}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isStudioPublishing || (!studioFile && !studioUrl.trim())}
                      className="w-full min-h-[38px] py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      {isStudioPublishing ? 'प्रकाशित हो रहा है...' : '☁️ वैश्विक क्लाउड में प्रकाशित करें'}
                    </button>
                  </form>

                  {studioItems.filter((it) => it.mediaType === studioTab).length > 0 && (
                    <div className="space-y-1 max-h-28 overflow-y-auto pt-1 border-t border-emerald-500/20">
                      {studioItems
                        .filter((it) => it.mediaType === studioTab)
                        .slice(0, 8)
                        .map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-2 text-[11px] px-2 py-1 rounded-md bg-black/5 dark:bg-white/5">
                            <span className="truncate font-semibold">{item.title}</span>
                            <button
                              type="button"
                              onClick={() => handleStudioDelete(item.id)}
                              className="p-1 text-red-600 hover:bg-red-500/15 rounded cursor-pointer shrink-0"
                              title="हटाएं"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="w-full py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold font-serif transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{language === 'pb' ? 'ਐਡਮਿਨ ਲੌਗ-ਆਉਟ ਕਰੋ' : language === 'en' ? 'Admin Logout' : 'एडमिन लॉग-आउट करें'}</span>
                </button>
              </div>
            )}
          </div>

          {/* 1-Click Full Data Backup & Restore (.JSON) Section at Top of Admin Injector */}
          <div
            id="admin-full-backup-restore-section"
            style={{
              backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : 'rgba(255, 251, 235, 0.95)',
              borderColor: theme.accentGold,
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 space-y-3 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="space-y-0.5 min-w-0">
                <h3
                  style={{ color: theme.sacredMaroon }}
                  className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5"
                >
                  <Database className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {language === 'pb'
                      ? '1-ਕਲਿੱਕ ਪੂਰਾ ਡੇਟਾ ਬੈਕਅੱਪ ਤੇ ਰੀਸਟੋਰ (.JSON)'
                      : language === 'en'
                      ? '1-Click Full Data Backup & Restore (.JSON)'
                      : '1-क्लिक पूर्ण डेटा बैकअप एवं रिस्टोर (.JSON)'}
                  </span>
                </h3>
                <p className="text-[11px] font-serif opacity-85 leading-relaxed">
                  {language === 'pb'
                    ? 'ਸਾਰੇ 59 ਸਲੋਟ, ਨਿਤਨੇਮ ਅਧਿਆਏ, ਅੱਪਲੋਡ ਕੀਤੀਆਂ ਤਸਵੀਰਾਂ ਅਤੇ IndexedDB / localStorage ਡੇਟਾ ਨੂੰ saheb-world-backup.json ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਕਰੋ ਜਾਂ ਬਿਨਾਂ ਡੁਪਲੀਕੇਟ ਦੇ ਵਾਪਸ ਲਿਆਓ।'
                    : language === 'en'
                    ? 'Export all 59 saved slots, Nitnem chapters, and uploaded images from IndexedDB & localStorage into saheb-world-backup.json, or restore cleanly without duplicates.'
                    : 'सभी 59 स्लॉट्स, नितनेम अध्याय, अपलोड किए गए चित्र और IndexedDB / localStorage डेटा को saheb-world-backup.json में सहेजें या बिना डुप्लिकेट के तुरंत वापस लाएं।'}
                </p>
              </div>

              {backupStats && (
                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold font-serif text-amber-950 dark:text-amber-200">
                    {backupStats.slotsCount} {language === 'en' ? 'Slots' : language === 'pb' ? 'ਸਲੋਟ' : 'स्लॉट्स'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold font-serif text-emerald-900 dark:text-emerald-200">
                    {backupStats.nitnemChaptersCount} {language === 'en' ? 'Nitnem' : language === 'pb' ? 'ਨਿਤਨੇਮ' : 'नितनेम'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-[10px] font-bold font-serif text-sky-900 dark:text-sky-200">
                    {backupStats.imagesCount} {language === 'en' ? 'Images' : language === 'pb' ? 'ਤਸਵੀਰਾਂ' : 'चित्र'}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                id="admin-full-backup-download-btn"
                onClick={handleExportJsonBackup}
                disabled={isBackingUp || isRestoringBackup}
                className="min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#8B2500] hover:bg-amber-700 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60 text-center"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {isBackingUp
                    ? language === 'pb'
                      ? 'ਬੈਕਅੱਪ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ...'
                      : language === 'en'
                      ? 'Preparing Backup...'
                      : 'बैकअप तैयार हो रहा है...'
                    : '📥 संपूर्ण डेटा बैकअप डाउनलोड करें (Download Backup .JSON)'}
                </span>
              </button>

              <label
                id="admin-full-backup-restore-btn"
                className={`min-h-[42px] px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition text-center ${
                  isRestoringBackup || isBackingUp ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                }`}
              >
                <input
                  type="file"
                  accept=".json,.JSON,application/json,text/json"
                  onChange={handleImportJsonBackup}
                  disabled={isRestoringBackup || isBackingUp}
                  className="hidden"
                />
                <Upload className="w-4 h-4 shrink-0" />
                <span>
                  {isRestoringBackup
                    ? language === 'pb'
                      ? 'ਡੇਟਾ ਵਾਪਸ ਲਿਆਂਦਾ ਜਾ ਰਿਹਾ ਹੈ...'
                      : language === 'en'
                      ? 'Restoring Data...'
                      : 'डेटा वापस लाया जा रहा है...'
                    : '📤 बैकअप फ़ाइल से डेटा वापस लाएं (Restore Backup .JSON)'}
                </span>
              </label>
            </div>

            {/* Secondary Action: Clear Local Drafts & Fall back cleanly to bundled JSON */}
            <div className="pt-2 flex items-center justify-between gap-2 flex-wrap border-t border-amber-600/20 text-[11px] font-serif">
              <span className="opacity-80">
                {language === 'pb'
                  ? 'ਮੂਲ ਸਥਿਤੀ ਤੇ ਵਾਪਸ ਜਾਓ (ਬੰਡਲ ਡੇਟਾ):'
                  : language === 'en'
                  ? 'Reset local drafts back to bundled source:'
                  : 'स्थानीय बदलाव साफ़ कर बंडल किए गए बैकअप पर लौटें:'}
              </span>
              <button
                type="button"
                id="admin-reset-to-bundled-backup-btn"
                onClick={handleResetToBundledBackup}
                disabled={isRestoringBackup || isBackingUp}
                className="px-3 py-1.5 rounded-xl border border-amber-600/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-950 dark:text-amber-200 font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {language === 'pb'
                    ? '🔄 ਸਥਾਨਕ ਡਰਾਫਟ ਸਾਫ਼ ਕਰੋ (Reset to Bundled Backup)'
                    : language === 'en'
                    ? '🔄 Clear Local Drafts (Reset to Bundled Backup)'
                    : '🔄 स्थानीय ड्राफ्ट साफ़ करें (Reset to Bundled Backup)'}
                </span>
              </button>
            </div>
          </div>

          {/* Cloud Sync Control Card */}
          <div
            style={{
              backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.08)' : 'rgba(236, 253, 245, 0.95)',
              borderColor: '#10B981',
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 space-y-3 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="space-y-0.5 min-w-0">
                <h3
                  style={{ color: '#065F46' }}
                  className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5 dark:text-emerald-300"
                >
                  <Database className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'pb'
                      ? '☁️ ਕਲਾਉਡ ਸਿਂਕ ਨਿਯੰਤਰਣ (Firestore Cloud Sync)'
                      : language === 'en'
                      ? '☁️ Firestore Cloud Sync Controls'
                      : '☁️ फायरस्टोर क्लाउड सिंक नियंत्रण'}
                  </span>
                </h3>
                <p className="text-[11px] font-serif opacity-85 leading-relaxed">
                  {language === 'pb'
                    ? 'ਸਾਰੇ ਸਲੋਟਾਂ ਨੂੰ ਕਲਾਉਡ ਡੇਟਾਬੇਸ ਵਿੱਚ ਪੁਸ਼ ਕਰੋ ਜਾਂ ਕਨੈਕਸ਼ਨ ਟੈਸਟ ਕਰੋ।'
                    : language === 'en'
                    ? 'Push all updated slots to Firestore or test database connectivity.'
                    : 'सभी अपडेटेड स्लॉट्स को फायरस्टोर क्लाउड पर पुश करें या कनेक्शन टेस्ट करें।'}
                </p>
              </div>

              {cloudSyncStatus && (
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-bold font-serif text-emerald-900 dark:text-emerald-200">
                  {cloudSyncStatus}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handlePushAllToCloud}
                disabled={isPushingCloud}
                className="min-h-[42px] px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60 text-center"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>
                  {isPushingCloud
                    ? 'सिंक हो रहा है...'
                    : '🚀 सभी स्लॉट्स क्लाउड पर पुश करें (Push All to Cloud)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isPushingCloud}
                className="min-h-[42px] px-3.5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60 text-center"
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>
                  {isPushingCloud
                    ? 'जांच हो रही है...'
                    : '🟢 कनेक्शन परीक्षण (Test Cloud Connection)'}
                </span>
              </button>
            </div>
          </div>

          {/* 📦 Copy / Export All Slot Overrides JSON (GitHub Bundle) */}
          <div
            style={{
              backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.08)' : 'rgba(236, 253, 245, 0.85)',
              borderColor: '#10B981',
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 space-y-3 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="space-y-0.5 min-w-0">
                <h3
                  style={{ color: '#065F46' }}
                  className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5 dark:text-emerald-300"
                >
                  <FileJson className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>📦 Export / Copy All Slot Overrides (for `src/data/admin_overrides.json`)</span>
                </h3>
                <p className="text-[11px] font-serif opacity-85 leading-relaxed text-stone-700 dark:text-stone-300">
                  {language === 'pb'
                    ? 'ਸਾਰੇ ਸਲੋਟਾਂ ਦੀਆਂ ਤਬਦੀਲੀਆਂ ਨੂੰ JSON ਵਜੋਂ ਕਾਪੀ ਕਰੋ ਜਾਂ ਡਾਊਨਲੋਡ ਕਰੋ ਤਾਂ ਜੋ GitHub `src/data/admin_overrides.json` ਵਿੱਚ ਸਥਾਈ ਤੌਰ ਤੇ ਜੋੜਿਆ ਜਾ ਸਕੇ।'
                    : language === 'en'
                    ? 'Copy or download all slot edits & Slot 14 offline images as a single JSON payload to commit into src/data/admin_overrides.json for permanent APK bundling.'
                    : 'सभी स्लॉट एडिट्स व स्लॉट #14 ऑफ़लाइन इमेज बदलावों को एक साथ JSON के रूप में कॉपी करें या डाउनलोड करें, ताकि सीधे `src/data/admin_overrides.json` में परमानेंट कमिट किया जा सके।'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  try {
                    const jsonStr = exportAllAdminOverridesJsonString();
                    navigator.clipboard?.writeText(jsonStr);
                    setToastMessage('✓ सभी स्लॉट ओवरराइड्स JSON क्लिपबोर्ड पर कॉपी हो गए!');
                    window.setTimeout(() => setToastMessage(null), 3000);
                  } catch (err) {
                    setToastMessage(`✗ कॉपी त्रुटि: ${err instanceof Error ? err.message : String(err)}`);
                  }
                }}
                className="min-h-[40px] px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-xs transition cursor-pointer text-center"
              >
                <Copy className="w-4 h-4 shrink-0" />
                <span>📋 Copy Overrides JSON to Clipboard</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  try {
                    const jsonStr = exportAllAdminOverridesJsonString();
                    const blob = new Blob([jsonStr], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'admin_overrides.json';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    setToastMessage('✓ admin_overrides.json डाउनलोड हो गया!');
                    window.setTimeout(() => setToastMessage(null), 3000);
                  } catch (err) {
                    setToastMessage(`✗ डाउनलोड त्रुटि: ${err instanceof Error ? err.message : String(err)}`);
                  }
                }}
                className="min-h-[40px] px-3.5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 shadow-xs transition cursor-pointer text-center"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>💾 Download `admin_overrides.json`</span>
              </button>
            </div>
          </div>

          {/* Offline Multi-Image Device Uploader & Local Gallery Card */}
          <div
            style={{
              backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : 'rgba(255, 251, 235, 0.95)',
              borderColor: '#D97706',
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 space-y-3.5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3
                    style={{ color: '#92400E' }}
                    className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5 dark:text-amber-300"
                  >
                    <UploadCloud className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>📁 ऑफ़लाइन मल्टी-इमेज अपलोडर (Offline IndexedDB & Local Gallery)</span>
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 text-[10px] font-bold font-serif border border-emerald-500/30">
                    100% ऑफ़लाइन • APK & Web तैयार
                  </span>
                </div>
                <p className="text-[11px] font-serif opacity-85 leading-relaxed text-stone-700 dark:text-stone-300">
                  {language === 'pb'
                    ? 'ਫ਼ੋਨ ਜਾਂ ਡਿਵਾਈਸ ਤੋਂ ਚਿੱਤਰ ਚੁਣੋ। ਚਿੱਤਰ WebP/JPEG ਵਿੱਚ ਸੰਕੁਚਿਤ ਹੋ ਕੇ IndexedDB ਵਿੱਚ 100% ਆਫ਼ਲਾਈਨ ਸੇਵ ਹੋਣਗੇ।'
                    : language === 'en'
                    ? 'Select images from your device or pick bundled /images/ assets. Uploaded images auto-compress (max 1600px WebP/JPEG) and save to offline IndexedDB.'
                    : 'फ़ोन या कंप्यूटर से एक साथ कई छवियाँ चुनें — प्रत्येक छवि स्वतः WebP/JPEG (अधिकतम 1600px) में संपीड़ित होकर IndexedDB में 100% ऑफ़लाइन सुरक्षित होगी।'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsBulkCardExpanded(!isBulkCardExpanded)}
                className="px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-xs font-bold font-serif flex items-center gap-1 transition cursor-pointer"
              >
                <span>{isBulkCardExpanded ? 'छुपाएँ' : 'खोलें'}</span>
                {isBulkCardExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {isBulkCardExpanded && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-700 via-amber-800 to-amber-900 hover:from-amber-800 hover:to-amber-950 text-white font-serif font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>
                      {isAnalyzingBulk
                        ? bulkAnalysisProgress || 'सहेजा जा रहा है...'
                        : '📁 फ़ोन/डिवाइस से फ़ाइल चुनें (Upload Offline Images)'}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={isAnalyzingBulk}
                      onChange={handleOfflineMultiFilesUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Bundled /images/ Visual Selector */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
                      ऐप में पहले से बंडल की गई `/images/` छवियाँ चुनें:
                    </span>
                    {selectedBulkBundledUrls.length > 0 && (
                      <button
                        type="button"
                        onClick={handlePublishSelectedBundledImages}
                        disabled={isAnalyzingBulk}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif cursor-pointer"
                      >
                        ✓ चुनी हुई ({selectedBulkBundledUrls.length}) गैलरी में जोड़ें
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {BUNDLED_LOCAL_IMAGES.slice(0, 6).map((b) => {
                      const active = selectedBulkBundledUrls.includes(b.url);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() =>
                            setSelectedBulkBundledUrls((prev) =>
                              prev.includes(b.url) ? prev.filter((u) => u !== b.url) : [...prev, b.url]
                            )
                          }
                          className={`p-1.5 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-500/15 ring-2 ring-emerald-500/40'
                              : 'border-amber-500/30 bg-white/80 dark:bg-zinc-900 hover:border-amber-500'
                          }`}
                        >
                          <img
                            src={b.url}
                            alt={b.title.hi}
                            className="w-full h-12 object-cover rounded-lg mb-1 bg-stone-900"
                          />
                          <p className="text-[10px] font-serif font-bold truncate" style={{ color: theme.textPrimary }}>
                            {b.title.hi}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {bulkSuccessMessage && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/15 border-2 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 text-xs font-serif font-bold flex items-start gap-2.5 shadow-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-black text-sm text-emerald-900 dark:text-emerald-100">
                        {bulkSuccessMessage}
                      </p>
                      <p className="text-[11px] opacity-85">
                        दर्शन गैलरी में बिना इंटरनेट के भी तुरंत उपलब्ध हैं।
                      </p>
                    </div>
                  </div>
                )}

                {bulkErrorMessage && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-950 dark:text-rose-200 text-xs font-serif font-bold flex items-center gap-2 shadow-xs">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{bulkErrorMessage}</span>
                  </div>
                )}

                {bulkScannedItems.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-amber-500/20">
                    <div className="flex items-center justify-between text-xs font-bold font-serif text-amber-950 dark:text-amber-200">
                      <span>हाल ही में जोड़ी गई तस्वीरें ({bulkScannedItems.length}):</span>
                      <span className="text-[11px] font-normal text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" />
                        ऑफ़लाइन सुरक्षित
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                      {bulkScannedItems.map((item, idx) => (
                        <div
                          key={`bulk_prev_${idx}`}
                          style={{
                            backgroundColor: isDarkMode ? '#1E1914' : '#FFFFFF',
                            borderColor: theme.cardBorder,
                          }}
                          className="p-2.5 rounded-xl border flex gap-2.5 shadow-2xs items-start"
                        >
                          <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-amber-500/30 bg-[#FFFDF8]">
                            <OfflineMediaImage
                              src={item.url}
                              alt={item.titleHi}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="space-y-1 min-w-0 flex-1 text-left">
                            <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold font-serif bg-amber-500/20 text-amber-800 dark:text-amber-300">
                              {item.category}
                            </span>
                            <h5 className="text-[11px] font-black font-serif truncate text-stone-900 dark:text-stone-100">
                              {item.titleHi}
                            </h5>
                            <p className="text-[10px] font-serif text-stone-600 dark:text-stone-300 line-clamp-2 leading-tight">
                              {item.descriptionHi}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {cmsMode !== 'video_studio' && (
          <>
          {/* Slot Selector Card (Preserving all 58 slots) */}
          <div
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            className="p-3.5 rounded-2xl border space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label
                style={{ color: theme.sacredMaroon }}
                className="text-xs sm:text-sm font-bold font-serif flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>ग्रंथ / कार्ड स्लॉट चुनें (सभी {totalSlots} स्लॉट्स):</span>
              </label>

              <label className="text-[11px] font-serif cursor-pointer flex items-center gap-1 text-amber-800 dark:text-amber-300 hover:underline font-bold">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportJsonBackup}
                  className="hidden"
                />
                <Upload className="w-3 h-3" />
                <span>📤 Restore JSON (बैकअप अपलोड)</span>
              </label>
            </div>

            {/* Compact Search & Filter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5 relative">
                <Search className="w-3.5 h-3.5 opacity-50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="स्लॉट खोजें (उदा. नितनेम, बीजक, #5)..."
                  style={{
                    backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs font-serif outline-none"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'all' | AdminSlotCategoryId)}
                style={{
                  backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="sm:col-span-4 px-2.5 py-1.5 rounded-xl border text-xs font-serif font-bold outline-none cursor-pointer"
              >
                <option value="all">सभी श्रेणियाँ ({totalSlots})</option>
                {ADMIN_SLOT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title[language] || cat.title.hi}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                style={{
                  backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="sm:col-span-3 px-2.5 py-1.5 rounded-xl border text-xs font-serif font-bold outline-none cursor-pointer"
              >
                <option value="all">सभी स्थिति</option>
                <option value="loaded">लोडेड ({loadedSlotsCount})</option>
                <option value="empty">रिक्त ({totalSlots - loadedSlotsCount})</option>
              </select>
            </div>

            <select
              value={selectedSlotId}
              onChange={(e) => setSelectedSlotId(e.target.value as AdminGranthSlotId)}
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.accentGold,
                color: theme.textPrimary,
              }}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold font-serif outline-none cursor-pointer"
            >
              {ADMIN_SLOT_CATEGORIES.map((cat) => {
                const catSlots = filteredSlots.filter((s) => s.category === cat.id);
                if (catSlots.length === 0) return null;
                return (
                  <optgroup key={cat.id} label={cat.title[language] || cat.title.hi}>
                    {catSlots.map((slot) => {
                      const st = slotStatuses[slot.id];
                      const statusLabel = st?.loaded ? `✓ ${st.itemCount} खंड लोडेड` : 'रिक्त';
                      return (
                        <option key={slot.id} value={slot.id}>
                          {slot.title[language] || slot.label} — [{statusLabel}]
                        </option>
                      );
                    })}
                  </optgroup>
                );
              })}
            </select>

            <p className="text-[11px] font-serif opacity-80 leading-relaxed">
              {selectedSlotMeta.description[language] || selectedSlotMeta.description.hi}
            </p>

            {/* Quick 21-Chapter Navigator for Guru Granth Sahib Kabir Bani (Slot #8) */}
            {isSggsSlot && (
              <div className="p-3 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black font-serif text-amber-950 dark:text-amber-200">
                    ☬ स्लॉट #8: गुरु ग्रंथ साहिब कबीर वाणी — २१ राग एवं अध्याय (#1–#21)
                  </span>
                  <span className="text-[10px] font-serif font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-md">
                    #21 के २४३ सलोक १००% सुरक्षित हैं
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {SGGS_21_CHAPTERS.map((ch) => {
                    const chInjectedCount = sggsItemsList.filter((it) => it.chapterNum === ch.number).length;
                    const chBuiltinCount = unifiedSlotItems.filter(
                      (it) => it.source !== 'injected' && (it.chapterNum || 1) === ch.number
                    ).length;
                    const chTotal = chInjectedCount + chBuiltinCount;
                    const isActiveCh = selectedSggsChapterNum === ch.number;
                    return (
                      <button
                        key={ch.slotId}
                        type="button"
                        onClick={() => {
                          setSelectedSggsChapterNum(ch.number);
                          setEditingIndex(null);
                          setEditingId(undefined);
                          setEditingBuiltinSource(false);
                          setEditingRawOrder(undefined);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-1 ${
                          isActiveCh
                            ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                            : 'bg-white/85 dark:bg-zinc-900 border-amber-500/30 hover:bg-amber-500/15'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold font-serif block truncate">
                            #{ch.number}. {ch.title.hi}
                          </span>
                          <span className={`text-[9.5px] font-mono block ${isActiveCh ? 'text-amber-200' : 'opacity-70'}`}>
                            {ch.angRange.hi}
                          </span>
                        </div>
                        {chTotal > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                              isActiveCh ? 'bg-white/20 text-white' : 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {chTotal}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {selectedSlotMeta.slotNumber === 33 && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/5 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200 block">
                  स्लॉट #33 स्वाध्याय टेम्पलेट मोड चुनें:
                </span>
                <span className="text-[11px] font-serif opacity-80 block">
                  मुख्य `11-चरण साखी` या संबद्ध `प्रश्नोत्तरी` प्रारूप में स्विच करें
                </span>
              </div>
              <div className="inline-flex rounded-xl border border-amber-600/35 bg-white/80 dark:bg-stone-900/80 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setSlot33SubMode('sakhi_11step');
                    setSmartPasteMismatchInfo(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-serif transition cursor-pointer ${
                    slot33SubMode === 'sakhi_11step'
                      ? 'bg-[#8B2500] text-white shadow-xs'
                      : 'text-amber-950 dark:text-amber-200 hover:bg-amber-500/10'
                  }`}
                >
                  11-चरण साखी
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlot33SubMode('quiz');
                    setSmartPasteMismatchInfo(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-serif transition cursor-pointer ${
                    slot33SubMode === 'quiz'
                      ? 'bg-[#8B2500] text-white shadow-xs'
                      : 'text-amber-950 dark:text-amber-200 hover:bg-amber-500/10'
                  }`}
                >
                  प्रश्नोत्तरी
                </button>
              </div>
            </div>
          )}

          {activeTemplateType === 'no_paste' && activeNoPasteNote ? (
            <div
              style={{
                backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : '#FFFDF7',
                borderColor: theme.accentGold,
              }}
              className="p-5 rounded-2xl border-2 space-y-2.5 text-center shadow-xs"
            >
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-600/35 text-[11px] font-bold font-serif text-[#8B2500] dark:text-amber-300">
                {activeNoPasteNote.badgeHi}
              </span>
              <p style={{ color: theme.sacredMaroon }} className="text-sm sm:text-base font-black font-serif">
                {activeNoPasteNote.titleHi}
              </p>
              <p className="text-xs sm:text-sm font-serif opacity-90 max-w-2xl mx-auto leading-relaxed">
                {activeNoPasteNote.descriptionHi}
              </p>
              <p className="text-[11px] font-serif font-bold text-emerald-800 dark:text-emerald-300">
                📌 {activeNoPasteNote.sourceRefHi}
              </p>
            </div>
          ) : (
            <>
          {[14, 21, 40, 48, 60].includes(selectedSlotMeta.slotNumber) ? (
            <div
              style={{
                backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.08)' : 'rgba(236, 253, 245, 0.85)',
                borderColor: '#10B981',
              }}
              className="p-4 rounded-2xl border-2 space-y-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="space-y-0.5 min-w-0">
                  <h3
                    style={{ color: '#065F46' }}
                    className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5 dark:text-emerald-300"
                  >
                    <ImageIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      🖼️ ऑफ़लाइन इमेज एवं मीडिया प्रबंधक (Slot #{selectedSlotMeta.slotNumber})
                    </span>
                  </h3>
                  <p className="text-[11px] font-serif opacity-85 leading-relaxed text-stone-700 dark:text-stone-300">
                    {language === 'pb'
                      ? 'ਫ਼ੋਨ ਤੋਂ ਸਿੱਧੀ ਫ਼ਾਈਲ ਚੁਣੋ (WebP/JPEG IndexedDB ਵਿੱਚ ਸੇਵ) ਜਾਂ ਬੰਡਲ /images/ ਚਿੱਤਰ ਚੁਣੋ ਤੇ ਸਿਰਲੇਖ (hi/pb/en) ਲਿਖੋ।'
                      : language === 'en'
                      ? 'Upload offline files directly from your device (saved cleanly to IndexedDB) or select any bundled /images/ asset with captions (hi/pb/en).'
                      : 'फ़ोन/डिवाइस से सीधे फ़ाइल चुनें (WebP/JPEG IndexedDB में 100% ऑफ़लाइन सुरक्षित) या बंडल्ड `/images/` फ़ोल्डर से छवि चुनें व शीर्षक (hi/pb/en) सेट करें।'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'slot-14-divine-darshan' as AdminGranthSlotId, num: 14, short: 'दर्शन #14' },
                    { id: 'slot-21-damakheda-index' as AdminGranthSlotId, num: 21, short: 'दिव्य गैलरी #21' },
                    { id: 'slot-40-acharya-parampara' as AdminGranthSlotId, num: 40, short: 'आचार्य #40' },
                    { id: 'slot-48-vani-card-maker' as AdminGranthSlotId, num: 48, short: 'कार्ड मेकर #48' },
                    { id: 'slot-60-teerth-darshan' as AdminGranthSlotId, num: 60, short: 'वॉलपेपर #60' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSlotId(s.id)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer ${
                        selectedSlotMeta.slotNumber === s.num
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white/80 dark:bg-zinc-900 border-emerald-500/40 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-500/15'
                      }`}
                    >
                      {s.short}
                    </button>
                  ))}
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 text-[10px] font-mono font-bold">
                    {slotMediaImages.length} Offline Images
                  </span>
                </div>
              </div>

              {/* Existing images list */}
              {slotMediaImages.length > 0 && (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {slotMediaImages.map((img, idx) => (
                    <div
                      key={`${img.id}-${idx}`}
                      className="p-2.5 rounded-xl border border-emerald-500/30 bg-white dark:bg-zinc-900 flex items-center gap-3 shadow-2xs"
                    >
                      <OfflineMediaImage
                        src={img.imageUrl}
                        alt={img.title.hi}
                        className="w-14 h-14 rounded-lg object-contain bg-stone-900 shrink-0 border border-amber-500/30"
                      />
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <p className="text-xs font-black font-serif truncate" style={{ color: theme.textPrimary }}>
                          {img.title.hi}
                        </p>
                        <p className="text-[10px] font-mono opacity-70 truncate" style={{ color: theme.textSecondary }}>
                          {img.imageUrl}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditMediaImage(idx)}
                          className="p-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 cursor-pointer"
                          title="संपादित करें / बदलें"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveMediaImage(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-black/5 text-xs disabled:opacity-30 cursor-pointer"
                          title="ऊपर ले जाएं"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveMediaImage(idx, 'down')}
                          disabled={idx === slotMediaImages.length - 1}
                          className="p-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-black/5 text-xs disabled:opacity-30 cursor-pointer"
                          title="नीचे ले जाएं"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveMediaImage(idx)}
                          className="p-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 cursor-pointer"
                          title="हटाएं"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add / Replace offline media form */}
              <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black font-serif text-emerald-900 dark:text-emerald-300">
                    {editingMediaIndex !== null
                      ? `✏️ छवि #${editingMediaIndex + 1} संपादित करें / बदलें`
                      : '➕ नई ऑफ़लाइन छवि जोड़ें'}
                  </span>
                  {editingMediaIndex !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMediaIndex(null);
                        setNewMediaUrl('');
                        setNewMediaTitleHi('');
                        setNewMediaTitlePb('');
                        setNewMediaTitleEn('');
                        setNewMediaSubtitle('');
                      }}
                      className="text-[11px] font-bold text-stone-600 dark:text-stone-300 underline cursor-pointer"
                    >
                      संपादन रद्द करें
                    </button>
                  )}
                </div>

                {/* Direct Offline Device Upload Button + Bundled Dropdown Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif flex items-center justify-center gap-2 cursor-pointer shadow-xs transition text-center">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>
                      {isUploadingMediaFile
                        ? 'सहेजा जा रहा है...'
                        : '📁 फ़ोन/डिवाइस से फ़ाइल चुनें (Upload Offline File)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,audio/*,video/*"
                      disabled={isUploadingMediaFile}
                      onChange={handleUploadOfflineMediaToManager}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowBundledPicker((p) => !p)}
                    className="min-h-[44px] px-3 py-2 rounded-xl border-2 border-emerald-600/50 bg-white dark:bg-zinc-900 hover:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 text-xs font-bold font-serif flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span>
                      🖼️ बंडल्ड `/images/` चुनें ({BUNDLED_LOCAL_IMAGES.length})
                    </span>
                    {showBundledPicker ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {showBundledPicker && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl border border-emerald-500/35 bg-white/90 dark:bg-zinc-950 max-h-56 overflow-y-auto">
                    {BUNDLED_LOCAL_IMAGES.map((item) => {
                      const isPicked = newMediaUrl === item.url;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNewMediaUrl(item.url);
                            if (!newMediaTitleHi.trim()) setNewMediaTitleHi(item.title.hi);
                            if (!newMediaTitlePb.trim()) setNewMediaTitlePb(item.title.pb);
                            if (!newMediaTitleEn.trim()) setNewMediaTitleEn(item.title.en);
                            setShowBundledPicker(false);
                          }}
                          className={`p-1.5 rounded-lg border text-left transition cursor-pointer ${
                            isPicked
                              ? 'border-emerald-600 bg-emerald-500/15 ring-2 ring-emerald-500/40'
                              : 'border-stone-200 dark:border-zinc-800 hover:border-emerald-500'
                          }`}
                        >
                          <img
                            src={item.url}
                            alt={item.title.hi}
                            className="w-full h-14 object-contain rounded bg-stone-900 mb-1"
                          />
                          <p className="text-[10px] font-bold font-serif truncate" style={{ color: theme.textPrimary }}>
                            {item.title.hi}
                          </p>
                          <p className="text-[9px] font-mono opacity-60 truncate">{item.url}</p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Instant live thumbnail preview + path field */}
                <div className="flex items-center gap-2.5">
                  {newMediaUrl.trim() && (
                    <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-emerald-500/40 bg-stone-900">
                      <OfflineMediaImage
                        src={newMediaUrl.trim()}
                        alt={newMediaTitleHi || 'Preview'}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <input
                    type="text"
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder="/images/Satguru_ji_02.webp या offline-media://..."
                    className="flex-1 min-h-[40px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono outline-none"
                    style={{ color: theme.textPrimary }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newMediaTitleHi}
                    onChange={(e) => setNewMediaTitleHi(e.target.value)}
                    placeholder="शीर्षक (हिंदी)"
                    className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-bold outline-none"
                    style={{ color: theme.textPrimary }}
                  />
                  <input
                    type="text"
                    value={newMediaTitlePb}
                    onChange={(e) => setNewMediaTitlePb(e.target.value)}
                    placeholder="शीर्षक (ਪੰਜਾਬੀ)"
                    className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-bold outline-none"
                    style={{ color: theme.textPrimary }}
                  />
                  <input
                    type="text"
                    value={newMediaTitleEn}
                    onChange={(e) => setNewMediaTitleEn(e.target.value)}
                    placeholder="Title (English)"
                    className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-bold outline-none"
                    style={{ color: theme.textPrimary }}
                  />
                </div>

                <input
                  type="text"
                  value={newMediaSubtitle}
                  onChange={(e) => setNewMediaSubtitle(e.target.value)}
                  placeholder="संक्षिप्त विवरण / कैप्शन (वैकल्पिक)"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-serif outline-none"
                  style={{ color: theme.textPrimary }}
                />

                <button
                  type="button"
                  onClick={handleSaveMediaImage}
                  disabled={!newMediaUrl.trim()}
                  className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold font-serif shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {editingMediaIndex !== null ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingMediaIndex !== null ? 'बदलाव सहेजें' : 'छवि सूची में जोड़ें व सहेजें'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
              <span className="text-[11px] font-serif font-bold text-emerald-900 dark:text-emerald-200">
                {selectedSlotMeta.slotNumber === 1
                  ? '📖 Slot #1 नितनेम गुटका साहेब (पाठ) का है — इमेज/मीडिया के लिए सही विज़ुअल स्लॉट चुनें:'
                  : `🖼️ ऑफ़लाइन इमेज एवं मीडिया प्रबंधक (विज़ुअल स्लॉट):`}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'slot-14-divine-darshan' as AdminGranthSlotId, label: 'Slot #14 दर्शन' },
                  { id: 'slot-21-damakheda-index' as AdminGranthSlotId, label: 'Slot #21 दिव्य गैलरी' },
                  { id: 'slot-48-vani-card-maker' as AdminGranthSlotId, label: 'Slot #48 कार्ड मेकर' },
                  { id: 'slot-60-teerth-darshan' as AdminGranthSlotId, label: 'Slot #60 वॉलपेपर' },
                ].map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      setShowOfflineMediaPanelForSlot(false);
                      setSelectedSlotId(target.id);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-emerald-600/40 bg-white dark:bg-zinc-900 hover:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer transition"
                  >
                    <ImageIcon className="w-3 h-3 shrink-0" />
                    <span>{target.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Slot Format & Archetype Template Guide Card */}
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/5 overflow-hidden">
            <div
              onClick={() => setShowSlotFormatGuide((prev) => !prev)}
              className="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-amber-500/10 transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm">📋</span>
                <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200 truncate">
                  {activeArchetypeMeta?.badgeHi || selectedSlotMeta.label} — मानक टैग फ़ॉर्मेट
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                {activeArchetypeMeta && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const blankTpl = activeArchetypeMeta.getBlankTemplate(selectedSlotMeta.slotNumber);
                      navigator.clipboard?.writeText(blankTpl);
                      setBlankTemplateCopiedFeedback(true);
                      window.setTimeout(() => setBlankTemplateCopiedFeedback(false), 2500);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#8B2500] hover:bg-amber-700 text-white text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{blankTemplateCopiedFeedback ? '✓ रिक्त टेम्पलेट कॉपी!' : 'Copy Blank Template'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const sample = getSampleJsonForSlot(selectedSlotId);
                    navigator.clipboard?.writeText(sample);
                    setTemplateCopiedFeedback(true);
                    window.setTimeout(() => setTemplateCopiedFeedback(false), 2500);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-amber-600/45 bg-white/75 dark:bg-stone-900/75 hover:bg-amber-500/15 text-[#8B2500] dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer"
                >
                  <FileJson className="w-3 h-3" />
                  <span>{templateCopiedFeedback ? '✓ JSON कॉपी!' : 'JSON Sample'}</span>
                </button>
                {showSlotFormatGuide ? <ChevronUp className="w-4 h-4 text-amber-700" /> : <ChevronDown className="w-4 h-4 text-amber-700" />}
              </div>
            </div>

            {showSlotFormatGuide && (
              <div className="px-3.5 pb-3 pt-1 border-t border-amber-500/20 space-y-2 text-[11px] font-serif">
                <p className="font-bold text-emerald-800 dark:text-emerald-300">
                  ✓ मंत्र फ़्रेमिंग व वर्तनी नियम: मूल पाठ अक्षुण्ण रहता है; व्याख्या में हिंदी <b>सतगुरु, सत्यनाम, साहेब</b> · पंजाबी <b>ਸਤਗੁਰੂ, ਸਤਯਨਾਮ, ਸਾਹੇਬ</b> · अंग्रेजी <b>Satguru, Satyanaam, Saheb</b> वर्तनी स्वतः लागू होती है।
                </p>
                {activeArchetypeMeta && (
                  <p className="opacity-90 leading-relaxed">
                    <b>{activeArchetypeMeta.badgeHi} टैग्स:</b> {activeArchetypeMeta.tagsSummaryHi}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ⚡ 1-CLICK ARCHETYPE SMART PASTE BOX + NITNEM RECOVERY BAR */}
          <div className="rounded-2xl border-2 border-amber-500/45 bg-gradient-to-br from-amber-500/10 to-orange-500/5 overflow-hidden shadow-xs">
            <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowSmartPasteBox((p) => !p)}
                className="flex items-center gap-2 text-left cursor-pointer min-w-0 flex-1"
              >
                <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-xs sm:text-sm font-black font-serif text-[#8B2500] dark:text-amber-200 truncate">
                  ⚡ स्मार्ट पेस्ट बॉक्स — {activeArchetypeMeta?.badgeHi || `स्लॉट #${selectedSlotMeta.slotNumber}`}
                </span>
                {showSmartPasteBox ? (
                  <ChevronUp className="w-4 h-4 text-amber-700 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-amber-700 shrink-0" />
                )}
              </button>

              <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={handleLoadExistingIntoSmartPaste}
                  className="px-2.5 py-1 rounded-lg border border-amber-600/40 bg-white/80 dark:bg-stone-900/80 hover:bg-amber-500/15 text-[#8B2500] dark:text-amber-200 text-[11px] font-bold font-serif cursor-pointer flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>मौजूदा डेटा लाएं</span>
                </button>
                {selectedSlotId === 'slot-1-nitnem' && (
                  <button
                    type="button"
                    onClick={handleRecoverNitnemData}
                    disabled={isSaving}
                    className="px-2.5 py-1 rounded-lg border border-emerald-600/45 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-900 dark:text-emerald-200 text-[11px] font-bold font-serif cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>नितनेम डेटा रिकवरी / रीसेट</span>
                  </button>
                )}
              </div>
            </div>

            {showSmartPasteBox && (
              <div className="px-3.5 pb-3.5 pt-2 border-t border-amber-500/25 space-y-2.5">
                <p className="text-[11px] font-serif opacity-90 leading-relaxed">
                  {activeArchetypeMeta?.hintHi}
                </p>
                <textarea
                  rows={7}
                  value={smartPasteInput}
                  onChange={(e) => {
                    setSmartPasteInput(e.target.value);
                    if (smartPasteMismatchInfo) setSmartPasteMismatchInfo(null);
                    if (smartPasteConflictInfo) setSmartPasteConflictInfo(null);
                  }}
                  placeholder={activeArchetypeMeta?.getPlaceholder(selectedSlotMeta.slotNumber) || ''}
                  style={{
                    backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="w-full p-3 rounded-xl border text-xs font-mono leading-relaxed outline-none focus:ring-2 focus:ring-amber-500/40 resize-y"
                />

                {smartPasteMismatchInfo?.hasMismatch && (
                  <div className="p-3 rounded-xl border-2 border-amber-600/60 bg-amber-500/15 space-y-2 text-xs font-serif">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-black text-amber-950 dark:text-amber-100">
                          ⚠️ स्लॉट असंगति चेतावनी (Slot Mismatch Warning)
                        </p>
                        <p className="opacity-90 leading-relaxed">
                          पेस्ट की गई सामग्री में{' '}
                          <b>
                            {smartPasteMismatchInfo.mismatchedSlots.map((m) => `[SLOT: ${m.slotNumber}]`).join(', ')}
                          </b>{' '}
                          दर्ज है, जबकि वर्तमान में <b>स्लॉट #{smartPasteMismatchInfo.selectedSlotNumber}</b> चयनित है। आप कहाँ सहेजना चाहते हैं?
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSmartPasteMismatchInfo(null)}
                        className="px-3 py-1.5 rounded-lg border border-stone-400/50 text-[11px] font-bold hover:bg-black/5 cursor-pointer"
                      >
                        रद्द करें
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunSmartPaste('force-selected')}
                        className="px-3 py-1.5 rounded-lg border border-amber-700/50 bg-white/80 dark:bg-stone-900 text-amber-950 dark:text-amber-200 text-[11px] font-bold hover:bg-amber-500/20 cursor-pointer"
                      >
                        चयनित स्लॉट #{smartPasteMismatchInfo.selectedSlotNumber} में ही सेव करें
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunSmartPaste('allow-switch')}
                        className="px-3 py-1.5 rounded-lg bg-[#8B2500] hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        पेस्ट किए गए {smartPasteMismatchInfo.mismatchedSlots.map((m) => `#${m.slotNumber}`).join(', ')} में सेव करें
                      </button>
                    </div>
                  </div>
                )}

                {smartPasteConflictInfo?.hasConflicts && (
                  <div className="p-3 rounded-xl border-2 border-amber-600/70 bg-amber-500/15 space-y-2 text-xs font-serif">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-black text-amber-950 dark:text-amber-100">
                          {language === 'pb'
                            ? '⚠️ ਅਧਿਆਇ ਨੰਬਰ ਪਹਿਲਾਂ ਤੋਂ ਮੌਜੂਦ ਹੈ'
                            : language === 'en'
                            ? '⚠️ Chapter Number Already Exists'
                            : '⚠️ अध्याय संख्या पहले से मौजूद है'}
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 opacity-95">
                          {smartPasteConflictInfo.conflicts.slice(0, 5).map((c, ci) => (
                            <li key={`${c.slotId}-${c.chapterNumber}-${ci}`}>
                              Slot #{c.slotNumber} — <b>Chapter #{c.chapterNumber}</b> ({c.existingTitle}) → next available: <b>#{c.suggestedChapterNumber}</b>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSmartPasteConflictInfo(null)}
                        className="px-3 py-1.5 rounded-lg border border-stone-400/50 text-[11px] font-bold hover:bg-black/5 cursor-pointer"
                      >
                        {language === 'pb' ? 'ਰੱਦ ਕਰੋ' : language === 'en' ? 'Cancel' : 'रद्द करें'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunSmartPaste('default', 'auto-increment')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {language === 'pb'
                          ? `ਅਗਲੇ ਨੰਬਰ #${smartPasteConflictInfo.conflicts[0]?.suggestedChapterNumber} ਤੇ ਸੇਵ ਕਰੋ`
                          : language === 'en'
                          ? `Auto-increment to #${smartPasteConflictInfo.conflicts[0]?.suggestedChapterNumber}`
                          : `अगले नंबर #${smartPasteConflictInfo.conflicts[0]?.suggestedChapterNumber} पर सेव करें`}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunSmartPaste('default', 'overwrite')}
                        className="px-3 py-1.5 rounded-lg bg-[#8B2500] hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {language === 'pb'
                          ? 'ਮੌਜੂਦਾ ਅਧਿਆਇ ਬਦਲੋ (Overwrite)'
                          : language === 'en'
                          ? 'Overwrite Existing Chapter'
                          : 'मौजूदा अध्याय बदलें (Overwrite)'}
                      </button>
                    </div>
                  </div>
                )}

                <label className="inline-flex items-center gap-2 text-[11px] font-bold font-serif cursor-pointer select-none opacity-90 hover:opacity-100">
                  <input
                    type="checkbox"
                    checked={overwriteExistingChapter}
                    onChange={(e) => {
                      setOverwriteExistingChapter(e.target.checked);
                      if (e.target.checked && smartPasteConflictInfo) setSmartPasteConflictInfo(null);
                    }}
                    className="w-3.5 h-3.5 accent-[#8B2500] rounded cursor-pointer"
                  />
                  <span>
                    {language === 'pb'
                      ? 'ਮੌਜੂਦਾ ਅਧਿਆਇ ਨੂੰ ਬਦਲੋ (Overwrite existing chapter)'
                      : language === 'en'
                      ? 'Overwrite existing chapter'
                      : 'मौजूदा अध्याय को बदलें (Overwrite existing chapter)'}
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {activeArchetypeMeta && (
                    <button
                      type="button"
                      onClick={() => {
                        setSmartPasteInput(activeArchetypeMeta.getBlankTemplate(selectedSlotMeta.slotNumber));
                        setSmartPasteMismatchInfo(null);
                        setSmartPasteConflictInfo(null);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-amber-600/40 bg-white/75 dark:bg-stone-900/75 hover:bg-amber-500/15 text-[#8B2500] dark:text-amber-200 text-xs font-bold font-serif cursor-pointer"
                    >
                      रिक्त टेम्पलेट भरें
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSmartSaving || !smartPasteInput.trim()}
                    onClick={() => handleRunSmartPaste('default')}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#8B2500] hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50 ml-auto"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{isSmartSaving ? 'सहेजा जा रहा है...' : '✨ स्मार्ट पेस्ट सहेजें'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          </>
          )}
          </>
          )}

          {activeTemplateType !== 'no_paste' && (
          <>
          {/* Mode Toggle Tabs: Default = आसान हिंदी लेखन मोड */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                id="admin-mode-easy-btn"
                onClick={() => setCmsMode('easy')}
                style={{
                  backgroundColor: cmsMode === 'easy' ? '#8B2500' : 'transparent',
                  color: cmsMode === 'easy' ? '#FFFFFF' : theme.textPrimary,
                  borderColor: cmsMode === 'easy' ? '#8B2500' : theme.cardBorder,
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold font-serif transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>आसान हिंदी लेखन मोड</span>
              </button>

              <button
                type="button"
                id="admin-mode-sakhi-card-btn"
                onClick={() => setCmsMode('sakhi_card')}
                style={{
                  backgroundColor: cmsMode === 'sakhi_card' ? '#8B2500' : 'transparent',
                  color: cmsMode === 'sakhi_card' ? '#FFFFFF' : theme.textPrimary,
                  borderColor: cmsMode === 'sakhi_card' ? '#8B2500' : theme.cardBorder,
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold font-serif transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Wand2 className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {language === 'pb'
                    ? '🪄 ਸਾਖੀ ਕਾਰਡ ਮੇਕਰ'
                    : language === 'en'
                    ? '🪄 Auto Sakhi Card'
                    : '🪄 साखी कार्ड मेकर'}
                </span>
              </button>

              <button
                type="button"
                id="admin-mode-video-studio-btn"
                onClick={() => setCmsMode('video_studio')}
                style={{
                  backgroundColor: cmsMode === 'video_studio' ? '#8B2500' : 'transparent',
                  color: cmsMode === 'video_studio' ? '#FFFFFF' : theme.textPrimary,
                  borderColor: cmsMode === 'video_studio' ? '#8B2500' : theme.cardBorder,
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold font-serif transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Film className="w-3.5 h-3.5 text-amber-500" />
                <span>🎬 साखी वीडियो स्टूडियो</span>
              </button>

              <button
                type="button"
                id="admin-mode-json-btn"
                onClick={() => {
                  if (cmsMode === 'easy') {
                    if (isUlatbansiSlot && ulatbansiOverridesList.length > 0) {
                      setJsonInput(compileSlot6ItemsToJson(ulatbansiOverridesList));
                    } else if (isSggsSlot && sggsItemsList.length > 0) {
                      setJsonInput(compileSggsItemsToJson(sggsItemsList, selectedSlotId, selectedSggsChapterNum));
                    } else if (!isSggsSlot && !isUlatbansiSlot && itemsList.length > 0) {
                      setJsonInput(compileEasyItemsToJson(itemsList, selectedSlotId));
                    }
                  }
                  setCmsMode('raw');
                }}
                style={{
                  backgroundColor: cmsMode === 'raw' ? '#8B2500' : 'transparent',
                  color: cmsMode === 'raw' ? '#FFFFFF' : theme.textPrimary,
                  borderColor: cmsMode === 'raw' ? '#8B2500' : theme.cardBorder,
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold font-serif transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>JSON कोड मोड (उन्नत)</span>
              </button>
            </div>

            {cmsMode === 'raw' && (
              <button
                type="button"
                onClick={() => {
                  const sample = getSampleJsonForSlot(selectedSlotId);
                  setJsonInput(sample);
                  setItemsList(parseJsonToEasyItems(sample));
                  if (isUlatbansiSlot) {
                    setUlatbansiOverridesList(parseSlot6RawToItems(sample));
                  }
                  if (isSggsSlot) {
                    setSggsItemsList(parseSggsJsonToItems(sample, selectedSlotId, selectedSggsChapterNum));
                  }
                }}
                className="text-xs font-serif font-bold text-amber-700 dark:text-amber-300 underline cursor-pointer"
              >
                उदाहरण JSON भरें
              </button>
            )}
          </div>

          {cmsMode === 'sakhi_card' ? (
            <AdminSakhiCardGenerator
              language={language}
              onLanguageChange={(nextLang) => setAppLanguage(nextLang)}
              onPublished={() => {
                getBackupPreviewCounts().then(setBackupStats).catch(() => {});
                showSuccessToast(
                  language === 'pb'
                    ? '✓ ਸਾਖੀ ਕਾਰਡ ਗੈਲਰੀ ਵਿੱਚ ਲਾਈਵ ਹੋ ਗਿਆ ਹੈ!'
                    : language === 'en'
                    ? '✓ Sakhi Card published live to Sacred Gallery!'
                    : '✓ साखी कार्ड ऐप गैलरी में लाइव एवं बैकअप हेतु सिंक हो गया है!'
                );
              }}
            />
          ) : cmsMode === 'video_studio' ? (
            <SakhiVideoStudio language={language} />
          ) : cmsMode === 'easy' && isSggsSlot ? (
            <div className="space-y-4">
              {/* Dedicated SGGS 3-in-1 Moolvani & 5-Stage Commentary Form */}
              <form
                ref={formCardRef as any}
                onSubmit={handleAddOrUpdateSection}
                style={{
                  backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : 'rgba(255, 251, 235, 0.92)',
                  borderColor: theme.accentGold,
                }}
                className="p-4 rounded-2xl border-2 space-y-3.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="space-y-0.5">
                    <h3
                      style={{ color: theme.sacredMaroon }}
                      className="text-sm font-black font-serif flex items-center gap-1.5"
                    >
                      <PenLine className="w-4 h-4 shrink-0" />
                      <span>
                        {editingIndex !== null
                          ? `SGGS #${activeSggsChapterMeta?.number} प्रविष्टि #${editingIndex + 1} संपादित करें`
                          : editingBuiltinSource && editingId
                          ? `SGGS #${activeSggsChapterMeta?.number} मूल वाणी संपादित करें`
                          : `SGGS #${activeSggsChapterMeta?.number}: ${activeSggsChapterMeta?.title.hi} (${activeSggsChapterMeta?.angRange.hi})`}
                      </span>
                    </h3>
                    {activeSggsChapterMeta?.number === 21 && (
                      <p className="text-[11px] font-serif text-emerald-800 dark:text-emerald-300 font-bold">
                        ✓ सलोक १ से २४३ (अंग १३६४–१३७७) पहले से सुरक्षित हैं — किसी भी सलोक को संपादित/हटाएं या नया जोड़ें।
                      </p>
                    )}
                  </div>

                  {(editingIndex !== null || editingId) && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-2.5 py-1 rounded-lg border border-stone-400/50 text-xs font-bold font-serif hover:bg-black/5 cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>नया लिखें / रद्द करें</span>
                    </button>
                  )}
                </div>

                {/* Ang + Trilingual Title */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
                      अंग संख्या (Ang #) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1430}
                      value={sggsAngInput}
                      onChange={(e) => setSggsAngInput(e.target.value)}
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-mono font-bold outline-none"
                    />
                  </div>
                  <div className="sm:col-span-9 space-y-1">
                    <label className="block text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
                      शीर्षक — हिन्दी (Title HI) *
                    </label>
                    <input
                      ref={titleInputRef}
                      type="text"
                      value={sectionTitleInput}
                      onChange={(e) => setSectionTitleInput(e.target.value)}
                      placeholder={`उदा. ${activeSggsChapterMeta?.title.hi || 'राग गौड़ी'} • शब्द १`}
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-serif font-bold outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={sggsTitlePbInput}
                    onChange={(e) => setSggsTitlePbInput(e.target.value)}
                    placeholder={`ਪੰਜਾਬੀ ਸਿਰਲੇਖ (ਵਿਕਲਪਿਕ, ਉਦਾ. ${activeSggsChapterMeta?.title.pb || ''})`}
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-serif outline-none"
                  />
                  <input
                    type="text"
                    value={sggsTitleEnInput}
                    onChange={(e) => setSggsTitleEnInput(e.target.value)}
                    placeholder={`English Title (Optional, e.g. ${activeSggsChapterMeta?.title.en || ''})`}
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-serif outline-none"
                  />
                </div>

                {/* 🌐 3-in-1 मूलवाणी */}
                <div className="p-3 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-black font-serif text-amber-950 dark:text-amber-200">
                      🌐 3-in-1 मूलवाणी (गुरमुखी, देवनागरी, Roman — मूल पाठ अक्षुण्ण रहता है)
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoFillSggsScripts}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/45 text-amber-950 dark:text-amber-200 text-[11px] font-bold font-serif cursor-pointer"
                    >
                      ✨ रिक्त लिपियाँ स्वतः भरें
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[11px] font-bold font-serif mb-1 text-amber-900 dark:text-amber-300">
                        ☬ ਗੁਰਮੁਖੀ ਮੂਲ ਪਾਠ (Gurmukhi Mool)
                      </label>
                      <textarea
                        rows={3}
                        value={sggsGurmukhiInput}
                        onChange={(e) => setSggsGurmukhiInput(e.target.value)}
                        placeholder="ਸਤਿਗੁਰੁ ਖੋਜਹੁ ਮਨ ਮੇਰੇ ॥"
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="w-full p-2.5 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none resize-y"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold font-serif mb-1 text-amber-900 dark:text-amber-300">
                        🪷 देवनागरी पाठ (Devanagari Mool)
                      </label>
                      <textarea
                        rows={3}
                        value={sectionLinesInput}
                        onChange={(e) => setSectionLinesInput(e.target.value)}
                        placeholder="सतगुरु खोजहु मन मेरे ॥"
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="w-full p-2.5 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none resize-y"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold font-serif mb-1 text-amber-900 dark:text-amber-300">
                        🔤 Roman Phonetic Transliteration
                      </label>
                      <textarea
                        rows={2}
                        value={sggsRomanInput}
                        onChange={(e) => setSggsRomanInput(e.target.value)}
                        placeholder="Satguru khojahu man mere ||"
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="w-full p-2.5 rounded-xl border text-xs font-mono leading-relaxed outline-none resize-y"
                      />
                    </div>
                  </div>
                </div>

                {/* ५ चरण व्याख्या */}
                <div className="p-3 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-black font-serif text-amber-950 dark:text-amber-200">
                      📖 ५ चरण व्याख्या (हम / हमें / हमारी सामूहिक स्वर व सतगुरु/सत्यनाम/साहेब वर्तनी)
                    </span>
                    <button
                      type="button"
                      onClick={handleSanitizeFormText}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/45 text-amber-950 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>✨ व्याख्या शुद्ध करें</span>
                    </button>
                  </div>

                  {/* Step 1: Shabdarth */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold font-serif text-amber-900 dark:text-amber-300">
                      📖 १. शब्दार्थ (प्रति पंक्ति प्रारूप: शब्द : हिंदी अर्थ | ਪੰਜਾਬੀ | English)
                    </label>
                    <textarea
                      rows={3}
                      value={sggsShabdarthInput}
                      onChange={(e) => setSggsShabdarthInput(e.target.value)}
                      placeholder={'सतगुरु : सत्य का बोध कराने वाले समर्थ सतगुरु | ਸੱਚ ਦਾ ਬੋਧ ਕਰਾਉਣ ਵਾਲੇ ਸਤਗੁਰੂ | The Enlightened Master'}
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                    />
                  </div>

                  {/* Step 2: Bhavarth */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-serif text-amber-900 dark:text-amber-300">
                      💡 २. भावार्थ (Hindi / ਪੰਜਾਬੀ / English)
                    </label>
                    <textarea
                      rows={2}
                      value={sectionBhavarthInput}
                      onChange={(e) => setSectionBhavarthInput(e.target.value)}
                      placeholder="हिन्दी भावार्थ (हम / हमें / हमारी रूप में)..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <textarea
                        rows={2}
                        value={sggsBhavarthPbInput}
                        onChange={(e) => setSggsBhavarthPbInput(e.target.value)}
                        placeholder="ਪੰਜਾਬੀ ਭਾਵਾਰਥ (वैकल्पिक)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                      <textarea
                        rows={2}
                        value={sectionEnglishInput}
                        onChange={(e) => setSectionEnglishInput(e.target.value)}
                        placeholder="English Meaning (Optional)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>
                  </div>

                  {/* Step 3: Chintan */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-serif text-blue-900 dark:text-blue-300">
                      💭 ३. दैनिक चिंतन (Hindi / ਪੰਜਾਬੀ / English)
                    </label>
                    <textarea
                      rows={2}
                      value={sggsChintanHiInput}
                      onChange={(e) => setSggsChintanHiInput(e.target.value)}
                      placeholder="हिन्दी दैनिक चिंतन..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full p-2 rounded-xl border text-xs font-serif outline-none resize-y"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sggsChintanPbInput}
                        onChange={(e) => setSggsChintanPbInput(e.target.value)}
                        placeholder="ਪੰਜਾਬੀ ਚਿੰਤਨ (वैकल्पिक)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                      />
                      <input
                        type="text"
                        value={sggsChintanEnInput}
                        onChange={(e) => setSggsChintanEnInput(e.target.value)}
                        placeholder="English Contemplation (Optional)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                      />
                    </div>
                  </div>

                  {/* Step 4: Acharana */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-serif text-emerald-900 dark:text-emerald-300">
                      🌿 ४. जीवन आचरण (Hindi / ਪੰਜਾਬੀ / English)
                    </label>
                    <textarea
                      rows={2}
                      value={sggsAcharanaHiInput}
                      onChange={(e) => setSggsAcharanaHiInput(e.target.value)}
                      placeholder="हिन्दी जीवन आचरण..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full p-2 rounded-xl border text-xs font-serif outline-none resize-y"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sggsAcharanaPbInput}
                        onChange={(e) => setSggsAcharanaPbInput(e.target.value)}
                        placeholder="ਪੰਜਾਬੀ ਜੀਵਨ ਆਚਰਨ (वैकल्पिक)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                      />
                      <input
                        type="text"
                        value={sggsAcharanaEnInput}
                        onChange={(e) => setSggsAcharanaEnInput(e.target.value)}
                        placeholder="English Daily Practice (Optional)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                      />
                    </div>
                  </div>

                  {/* Step 5: Samarpan */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-serif text-purple-900 dark:text-purple-300">
                      🙏 ५. समर्पण प्रार्थना (Hindi / ਪੰਜਾਬੀ / English)
                    </label>
                    <textarea
                      rows={2}
                      value={sggsSamarpanHiInput}
                      onChange={(e) => setSggsSamarpanHiInput(e.target.value)}
                      placeholder="हिन्दी समर्पण प्रार्थना..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full p-2 rounded-xl border text-xs font-serif outline-none resize-y"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sggsSamarpanPbInput}
                        onChange={(e) => setSggsSamarpanPbInput(e.target.value)}
                        placeholder="ਪੰਜਾਬੀ ਅਰਦਾਸ (वैकल्पिक)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                      />
                      <input
                        type="text"
                        value={sggsSamarpanEnInput}
                        onChange={(e) => setSggsSamarpanEnInput(e.target.value)}
                        placeholder="English Prayer (Optional)"
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                      />
                    </div>
                  </div>
                </div>

                {sanitizeFeedback && (
                  <p className="text-[11px] font-bold font-serif text-emerald-700 dark:text-emerald-300">
                    {sanitizeFeedback}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#8B2500] hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {editingIndex !== null || editingId ? (
                      <>
                        <Save className="w-4 h-4 shrink-0" />
                        <span>{isSaving ? 'सहेजा जा रहा है...' : 'बदलाव सहेजें'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>{isSaving ? 'जोड़ा जा रहा है...' : '+ पावन वाणी जोड़ें'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Unified Saved + Built-in SGGS Entries for Selected Chapter */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 style={{ color: theme.sacredMaroon }} className="text-xs sm:text-sm font-black font-serif">
                    SGGS #{selectedSggsChapterNum} ({activeSggsChapterMeta?.title.hi}) — सहेजी ({displayedSggsInjectedWithIdx.length}) + मूल वाणी ({displayedSggsBuiltinItems.length})
                  </h4>
                  <input
                    type="text"
                    value={itemSearchQuery}
                    onChange={(e) => {
                      setItemSearchQuery(e.target.value);
                      setVisibleUnifiedCount(40);
                    }}
                    placeholder="SGGS वाणी खोजें..."
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="px-3 py-1.5 rounded-xl border text-xs font-serif outline-none min-w-[180px]"
                  />
                </div>

                {visibleDeletedIds.length > 0 && (
                  <div className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
                    <span className="font-bold text-amber-900 dark:text-amber-200">
                      हटाई गई मूल वाणियाँ ({visibleDeletedIds.length}):
                    </span>
                    {visibleDeletedIds.slice(0, 6).map((delId) => (
                      <button
                        key={delId}
                        type="button"
                        onClick={() => handleRestoreAnyBuiltinItem(delId)}
                        className="px-2 py-0.5 rounded-lg bg-white/80 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-200 font-bold cursor-pointer hover:bg-amber-500/20"
                      >
                        ↺ {formatDeletionTombstoneLabel(delId)} बहाल करें
                      </button>
                    ))}
                  </div>
                )}

                {displayedSggsInjectedWithIdx.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold font-serif text-emerald-800 dark:text-emerald-300">
                      जोड़ी गई वाणियाँ ({displayedSggsInjectedWithIdx.length}):
                    </p>
                    {displayedSggsInjectedWithIdx.map(({ item: sItem, idx: sIdx }) => (
                      <div
                        key={sItem.id || sIdx}
                        style={{
                          backgroundColor: editingIndex === sIdx ? (isDarkMode ? '#241B12' : '#FFFBEB') : theme.cardBg,
                          borderColor: editingIndex === sIdx ? theme.accentGold : theme.cardBorder,
                        }}
                        className="p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[11px] font-black bg-[#8B2500] text-white">
                              अंग {sItem.ang}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
                              नई प्रविष्टि
                            </span>
                            <h5 className="font-serif font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                              {sItem.titleHi}
                            </h5>
                          </div>
                          <p className="text-xs font-serif opacity-80 line-clamp-2">
                            {sItem.moolDevanagari[0] || sItem.moolGurmukhi[0] || sItem.moolRoman[0]}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={sIdx === 0 || isSaving}
                            onClick={() => handleMoveLoadedSggsItem(sIdx, -1)}
                            title="ऊपर ले जाएं (Move Up)"
                            className="min-h-[34px] w-8 rounded-lg border border-amber-500/35 hover:bg-amber-500/15 flex items-center justify-center cursor-pointer disabled:opacity-35"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={sIdx === sggsItemsList.length - 1 || isSaving}
                            onClick={() => handleMoveLoadedSggsItem(sIdx, 1)}
                            title="नीचे ले जाएं (Move Down)"
                            className="min-h-[34px] w-8 rounded-lg border border-amber-500/35 hover:bg-amber-500/15 flex items-center justify-center cursor-pointer disabled:opacity-35"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditLoadedSggsItem(sIdx)}
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/35 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif cursor-pointer"
                          >
                            ✏️ संपादित करें
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLoadedSggsItem(sIdx)}
                            disabled={isSaving}
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-bold font-serif cursor-pointer disabled:opacity-50"
                          >
                            🗑️ हटाएं
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {displayedSggsBuiltinItems.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold font-serif text-amber-900 dark:text-amber-200">
                      ऐप में पहले से लोड मूल SGGS वाणियाँ ({displayedSggsBuiltinItems.length}):
                    </p>
                    {displayedSggsBuiltinItems.slice(0, visibleUnifiedCount).map((bItem) => {
                      const isOverridden = Boolean(slotOverrides[bItem.id]);
                      const isEditingThis = editingBuiltinSource && editingId === bItem.id;
                      return (
                        <div
                          key={bItem.id}
                          style={{
                            backgroundColor: isEditingThis ? (isDarkMode ? '#241B12' : '#FFFBEB') : theme.cardBg,
                            borderColor: isEditingThis ? theme.accentGold : theme.cardBorder,
                          }}
                          className="p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {bItem.ang && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-[#8B2500] text-white">
                                  अंग {bItem.ang}
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isOverridden
                                    ? 'bg-blue-500/15 text-blue-800 dark:text-blue-200 border border-blue-500/30'
                                    : 'bg-stone-500/10 text-stone-700 dark:text-stone-300'
                                }`}
                              >
                                {isOverridden ? 'संपादित मूल पाठ' : 'मूल पाठ'}
                              </span>
                              <h5 className="font-serif font-bold text-xs sm:text-sm truncate">
                                {bItem.title.hi}
                              </h5>
                            </div>
                            <p className="text-xs font-serif opacity-80 line-clamp-2">
                              {bItem.lines.hi[0] || bItem.lines.pb[0]}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditBuiltinSggsItem(bItem)}
                              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/35 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif cursor-pointer"
                            >
                              ✏️ संपादित करें
                            </button>
                            {isOverridden && (
                              <button
                                type="button"
                                onClick={() => handleRestoreAnyBuiltinItem(bItem.id)}
                                disabled={isSaving}
                                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-stone-500/10 hover:bg-stone-500/20 border border-stone-500/30 text-xs font-bold font-serif cursor-pointer"
                              >
                                ↺ बहाल करें
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteAnyBuiltinItem(bItem.id, bItem.title.hi)}
                              disabled={isSaving}
                              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-bold font-serif cursor-pointer"
                            >
                              🗑️ हटाएं
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {displayedSggsBuiltinItems.length > visibleUnifiedCount && (
                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={() => setVisibleUnifiedCount((prev) => prev + 40)}
                          className="px-4 py-1.5 rounded-xl border border-amber-600/40 bg-amber-500/15 text-xs font-bold font-serif cursor-pointer"
                        >
                          +40 और दिखाएं (शेष {displayedSggsBuiltinItems.length - visibleUnifiedCount})
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  displayedSggsInjectedWithIdx.length === 0 && (
                    <div className="p-5 text-center rounded-2xl border border-dashed border-amber-500/35 text-xs font-serif opacity-80">
                      इस अध्याय में अभी कोई प्रविष्टि नहीं जोड़ी गई है। ऊपर का 3-in-1 फॉर्म भरकर "+ पावन वाणी जोड़ें" दबाएं।
                    </div>
                  )
                )}
              </div>
            </div>
          ) : cmsMode === 'easy' && isUlatbansiSlot ? (
            <div className="space-y-4">
              {/* Top Preservation Banner */}
              <div className="p-3 rounded-2xl border border-emerald-600/35 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-black font-serif text-emerald-900 dark:text-emerald-200">
                    ✓ सभी २५० मूल उलटबांसी पद (#1 से #250) १००% सुरक्षित हैं — बिना किसी डेटा हानि के संपादित करें या नए (#251+) जोड़ें।
                  </p>
                  <p className="text-[11px] font-serif opacity-85 text-emerald-950 dark:text-emerald-300">
                    सहेजे गए सभी बदलाव व नए पद तुरंत उलटबांसी संग्रह, 3D गेमिंग क्विज़ और खोज इंजन में लाइव सिंक होते हैं।
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-bold font-mono shrink-0">
                  {ulatbansiOverridesList.length} संपादित / नए
                </span>
              </div>

              {/* Dedicated Slot #6 Add / Edit Form */}
              <form
                ref={formCardRef as any}
                onSubmit={handleAddOrUpdateSection}
                style={{
                  backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : 'rgba(255, 251, 235, 0.92)',
                  borderColor: theme.accentGold,
                }}
                className="p-4 rounded-2xl border-2 space-y-3.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3
                    style={{ color: theme.sacredMaroon }}
                    className="text-sm font-black font-serif flex items-center gap-1.5"
                  >
                    <PenLine className="w-4 h-4 shrink-0" />
                    <span>
                      {editingId
                        ? `उलटबांसी पद #${ubNumberInput} संपादित करें`
                        : `नया उलटबांसी पद जोड़ें (#${ubNumberInput})`}
                    </span>
                  </h3>

                  {editingId && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-2.5 py-1 rounded-lg border border-stone-400/50 text-xs font-bold font-serif hover:bg-black/5 cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>नया लिखें / रद्द करें</span>
                    </button>
                  )}
                </div>

                {/* Number + Category + Title */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
                      क्रम संख्या (#)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={ubNumberInput}
                      disabled={Boolean(editingId && ulatbansiBase250.some((q) => q.id === editingId))}
                      onChange={(e) => setUbNumberInput(e.target.value)}
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-mono font-bold outline-none disabled:opacity-65"
                    />
                  </div>
                  <div className="sm:col-span-4 space-y-1">
                    <label className="block text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
                      श्रेणी (Category) *
                    </label>
                    <select
                      value={ubRealmInput}
                      onChange={(e) => setUbRealmInput(e.target.value as UlatvasiRealm)}
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-serif font-bold outline-none cursor-pointer"
                    >
                      <option value="kautuhal">{ULATBANSI_REALM_TITLES.kautuhal.hi}</option>
                      <option value="antaryog">{ULATBANSI_REALM_TITLES.antaryog.hi}</option>
                      <option value="shunya-samadhi">{ULATBANSI_REALM_TITLES['shunya-samadhi'].hi}</option>
                    </select>
                  </div>
                  <div className="sm:col-span-6 space-y-1">
                    <label className="block text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200">
                      शीर्षक (Title) *
                    </label>
                    <input
                      ref={titleInputRef}
                      type="text"
                      value={sectionTitleInput}
                      onChange={(e) => setSectionTitleInput(e.target.value)}
                      placeholder="उदा. 251. उलटे कुएँ में अनहद बाजा"
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-serif font-bold outline-none"
                    />
                  </div>
                </div>

                {/* Original Verse */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label className="block text-xs font-bold font-serif text-amber-950 dark:text-amber-200">
                      मूल उलटबांसी वाणी (Original Verse) *
                    </label>
                    <button
                      type="button"
                      onClick={handleSanitizeFormText}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/45 text-amber-950 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                      <span>✨ वाणी शुद्ध करें</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={sectionLinesInput}
                    onChange={(e) => setSectionLinesInput(e.target.value)}
                    placeholder={'गगन मंडल में ऊँधा कुआँ, तहाँ अमृत का बासा।\nसगुरा होइ सो भरि भरि पीवै, निगुरा जाय पियासा॥'}
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none resize-y"
                  />
                </div>

                {/* 1. Outward Symbolic Imagery */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold font-serif text-rose-900 dark:text-rose-300">
                    १. बाह्य उल्टा दृश्य (Outward Symbolic Imagery)
                  </label>
                  <textarea
                    rows={2}
                    value={ubOutwardHiInput}
                    onChange={(e) => setUbOutwardHiInput(e.target.value)}
                    placeholder="बाहरी सांसारिक दृष्टि से यह उल्टा या असंभव दृश्य कैसा प्रतीत होता है..."
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-2.5 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none resize-y"
                  />
                </div>

                {/* 2. Inward Spiritual Essence */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold font-serif text-emerald-900 dark:text-emerald-300">
                    २. अंतर्मुखी उलटबांसी रहस्य (Inward Spiritual Essence)
                  </label>
                  <textarea
                    rows={3}
                    value={sectionBhavarthInput}
                    onChange={(e) => setSectionBhavarthInput(e.target.value)}
                    placeholder="हम / हमें / हमारी सामूहिक स्वर में आंतरिक योग व एक सत्यनाम का गूढ़ रहस्य लिखें..."
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-2.5 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none resize-y"
                  />
                </div>

                {/* 3. Practical Sadhana Guidance */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold font-serif text-blue-900 dark:text-blue-300">
                    ३. साधक हेतु व्यावहारिक साधना सूत्र (Practical Sadhana Guidance)
                  </label>
                  <textarea
                    rows={2}
                    value={ubSadhanaHiInput}
                    onChange={(e) => setUbSadhanaHiInput(e.target.value)}
                    placeholder="दैनिक जीवन व सुमिरन में हम इस उलटबांसी ज्ञान को कैसे उतारें..."
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-2.5 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none resize-y"
                  />
                </div>

                {/* Optional Trilingual Overrides (Punjabi & English) */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-2.5 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setUbShowTrilingual((prev) => !prev)}
                    className="w-full flex items-center justify-between text-xs font-bold font-serif text-amber-950 dark:text-amber-200 cursor-pointer"
                  >
                    <span>🌐 ਪੰਜਾਬੀ / English अनुवाद संपादित करें (वैकल्पिक — रिक्त होने पर स्वतः बनेगा)</span>
                    <span>{ubShowTrilingual ? '▲ छुपाएं' : '▼ खोलें'}</span>
                  </button>

                  {ubShowTrilingual && (
                    <div className="space-y-2.5 pt-2 border-t border-amber-500/20">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={ubTitlePbInput}
                          onChange={(e) => setUbTitlePbInput(e.target.value)}
                          placeholder="ਪੰਜਾਬੀ ਸਿਰਲੇਖ (Title PB)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                        />
                        <input
                          type="text"
                          value={ubTitleEnInput}
                          onChange={(e) => setUbTitleEnInput(e.target.value)}
                          placeholder="English Title (Title EN)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full px-2.5 py-2 rounded-xl border text-xs font-serif outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <textarea
                          rows={2}
                          value={ubVersePbInput}
                          onChange={(e) => setUbVersePbInput(e.target.value)}
                          placeholder="ਮੂਲ ਉਲਟਬਾਂਸੀ ਬਾਣੀ (Punjabi Verse)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                        <textarea
                          rows={2}
                          value={ubVerseEnInput}
                          onChange={(e) => setUbVerseEnInput(e.target.value)}
                          placeholder="Original Verse (Roman / English)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <textarea
                          rows={2}
                          value={ubOutwardPbInput}
                          onChange={(e) => setUbOutwardPbInput(e.target.value)}
                          placeholder="੧. ਬਾਹਰੀ ਉਲਟਾ ਦ੍ਰਿਸ਼ (Punjabi Outward Imagery)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                        <textarea
                          rows={2}
                          value={ubOutwardEnInput}
                          onChange={(e) => setUbOutwardEnInput(e.target.value)}
                          placeholder="1. Outward Symbolic Imagery (English)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <textarea
                          rows={2}
                          value={ubInwardPbInput}
                          onChange={(e) => setUbInwardPbInput(e.target.value)}
                          placeholder="੨. ਅੰਤਰਮੁਖੀ ਉਲਟਬਾਂਸੀ ਰਹੱਸ (Punjabi Inward Essence)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                        <textarea
                          rows={2}
                          value={ubInwardEnInput}
                          onChange={(e) => setUbInwardEnInput(e.target.value)}
                          placeholder="2. Inward Spiritual Essence (English)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <textarea
                          rows={2}
                          value={ubSadhanaPbInput}
                          onChange={(e) => setUbSadhanaPbInput(e.target.value)}
                          placeholder="੩. ਸਾਧਕ ਲਈ ਵਿਵਹਾਰਕ ਸਾਧਨਾ ਸੂਤਰ (Punjabi)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                        <textarea
                          rows={2}
                          value={ubSadhanaEnInput}
                          onChange={(e) => setUbSadhanaEnInput(e.target.value)}
                          placeholder="3. Practical Sadhana Guidance (English)"
                          style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                          className="w-full p-2 rounded-xl border text-xs font-serif outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {sanitizeFeedback && (
                  <p className="text-[11px] font-bold font-serif text-emerald-700 dark:text-emerald-300">
                    {sanitizeFeedback}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#8B2500] hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {editingId ? (
                      <>
                        <Save className="w-4 h-4 shrink-0" />
                        <span>{isSaving ? 'सहेजा जा रहा है...' : 'बदलाव सहेजें'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>{isSaving ? 'जोड़ा जा रहा है...' : '+ उलटबांसी पद जोड़ें'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Unified 250+ Ulatbansi Search, Realm Filters & Manager List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 style={{ color: theme.sacredMaroon }} className="text-xs sm:text-sm font-black font-serif">
                    संपूर्ण उलटबांसी संकलन ({ulatbansiUnifiedList.length} पद — #1 से #250 मूल + कस्टम)
                  </h4>
                  {isLoadingUlatbansiBase && (
                    <span className="text-[11px] font-serif font-bold text-amber-700 dark:text-amber-300">
                      २५० मूल उलटबांसी पद लोड हो रहे हैं...
                    </span>
                  )}
                </div>

                {/* Search & Category Filter Bar */}
                <div className="p-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 opacity-50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={ulatbansiItemSearch}
                      onChange={(e) => {
                        setUlatbansiItemSearch(e.target.value);
                        setUlatbansiVisibleCount(30);
                      }}
                      placeholder="#संख्या, शीर्षक या उलटबांसी वाणी खोजें (उदा. 125, कंबल, गगन)..."
                      style={{
                        backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                        borderColor: theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full pl-8 pr-3 py-2 rounded-xl border text-xs font-serif outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all' as const, label: `सभी (${ulatbansiUnifiedList.length})` },
                      { id: 'kautuhal' as const, label: ULATBANSI_REALM_TITLES.kautuhal.hi },
                      { id: 'antaryog' as const, label: ULATBANSI_REALM_TITLES.antaryog.hi },
                      { id: 'shunya-samadhi' as const, label: ULATBANSI_REALM_TITLES['shunya-samadhi'].hi },
                      { id: 'customized' as const, label: `संपादित / नए (${ulatbansiOverridesList.length})` },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          setUlatbansiRealmFilter(pill.id);
                          setUlatbansiVisibleCount(30);
                        }}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold font-serif border transition cursor-pointer ${
                          ulatbansiRealmFilter === pill.id
                            ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                            : 'bg-white/85 dark:bg-zinc-900 border-amber-500/35 text-amber-950 dark:text-amber-200 hover:bg-amber-500/15'
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredUlatbansiList.length === 0 ? (
                  <div className="p-5 text-center rounded-2xl border border-dashed border-amber-500/35 text-xs font-serif opacity-80">
                    इस खोज/फ़िल्टर में कोई उलटबांसी पद नहीं मिला।
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredUlatbansiList.slice(0, ulatbansiVisibleCount).map((entry) => {
                      const isActiveEdit = editingId === entry.id;
                      const realmMeta = ULATBANSI_REALM_TITLES[entry.realm];
                      return (
                        <div
                          key={entry.id}
                          style={{
                            backgroundColor: isActiveEdit ? (isDarkMode ? '#241B12' : '#FFFBEB') : theme.cardBg,
                            borderColor: isActiveEdit ? theme.accentGold : theme.cardBorder,
                          }}
                          className="p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded text-[11px] font-black font-mono bg-[#8B2500] text-white">
                                #{entry.number}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold font-serif bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-500/30">
                                {realmMeta.hi}
                              </span>
                              {entry.source === 'edited' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/15 text-blue-800 dark:text-blue-200 border border-blue-500/30">
                                  संपादित
                                </span>
                              )}
                              {entry.source === 'custom' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/30">
                                  नया स्लॉट
                                </span>
                              )}
                              {entry.source === 'builtin' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-500/10 text-stone-700 dark:text-stone-300">
                                  मूल संकलन
                                </span>
                              )}
                            </div>
                            <h5 className="font-serif font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                              {entry.item.titleHi}
                            </h5>
                            <p className="text-xs font-serif opacity-80 line-clamp-2 leading-relaxed">
                              {entry.item.verseHi}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 flex-wrap">
                            <button
                              type="button"
                              onClick={() => handleEditUlatbansiEntry(entry)}
                              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/35 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif cursor-pointer"
                            >
                              ✏️ संपादित करें
                            </button>
                            {entry.source === 'edited' && (
                              <button
                                type="button"
                                onClick={() => handleResetUlatbansiOverride(entry.id)}
                                disabled={isSaving}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-stone-500/10 hover:bg-stone-500/20 border border-stone-500/30 text-stone-800 dark:text-stone-200 text-xs font-bold font-serif cursor-pointer disabled:opacity-50"
                              >
                                ↺ मूल रूप पर रीसेट
                              </button>
                            )}
                            {entry.source === 'custom' ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteUlatbansiCustom(entry.id)}
                                disabled={isSaving}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-bold font-serif cursor-pointer disabled:opacity-50"
                              >
                                🗑️ हटाएं
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDeleteAnyBuiltinItem(entry.id, entry.item.titleHi)}
                                disabled={isSaving}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-bold font-serif cursor-pointer disabled:opacity-50"
                              >
                                🗑️ हटाएं
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {visibleDeletedIds.length > 0 && (
                      <div className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
                        <span className="font-bold text-amber-900 dark:text-amber-200">
                          हटाए गए मूल पद ({visibleDeletedIds.length}):
                        </span>
                        {visibleDeletedIds.slice(0, 6).map((delId) => (
                          <button
                            key={delId}
                            type="button"
                            onClick={() => handleRestoreAnyBuiltinItem(delId)}
                            className="px-2 py-0.5 rounded-lg bg-white/80 dark:bg-zinc-900 border border-amber-500/40 font-bold cursor-pointer"
                          >
                            ↺ {formatDeletionTombstoneLabel(delId)} बहाल करें
                          </button>
                        ))}
                      </div>
                    )}

                    {filteredUlatbansiList.length > ulatbansiVisibleCount && (
                      <div className="pt-2 text-center">
                        <button
                          type="button"
                          onClick={() => setUlatbansiVisibleCount((prev) => prev + 30)}
                          className="px-4 py-2 rounded-xl border border-amber-600/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif cursor-pointer"
                        >
                          और पद दिखाएं (+30) — शेष {filteredUlatbansiList.length - ulatbansiVisibleCount}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : cmsMode === 'easy' ? (
            <div className="space-y-4">
              {/* Direct Easy Hindi Form Card */}
              <form
                ref={formCardRef as any}
                onSubmit={handleAddOrUpdateSection}
                style={{
                  backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : 'rgba(255, 251, 235, 0.9)',
                  borderColor: theme.accentGold,
                }}
                className="p-4 rounded-2xl border-2 space-y-3 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3
                    style={{ color: theme.sacredMaroon }}
                    className="text-sm font-black font-serif flex items-center gap-1.5"
                  >
                    <PenLine className="w-4 h-4" />
                    <span>
                      {editingIndex !== null
                        ? `खंड #${editingIndex + 1} संपादित करें (मात्रा / पाठ सुधार)`
                        : editingId
                        ? 'चयनित पाठ संपादित करें (मात्रा सुधार)'
                        : 'नया खंड / पाठ लिखें (आसान हिंदी फॉर्म)'}
                    </span>
                  </h3>

                  {(editingIndex !== null || editingId) && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-2.5 py-1 rounded-lg border border-stone-400/50 text-xs font-bold font-serif hover:bg-black/5 cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>नया लिखें / रद्द करें</span>
                    </button>
                  )}
                </div>

                {/* Parent Section & Exact 67-Chapter Selector for Nitnem Gutka Saheb */}
                {selectedSlotId === 'slot-1-nitnem' && (
                  <div className="space-y-2.5 p-3 rounded-xl border border-amber-500/35 bg-amber-500/5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] font-bold font-serif text-amber-900 dark:text-amber-200">
                        १) मूल खंड चुनें (Parent Section) * — प्रत्येक पाठ केवल अपने सही खंड में रहेगा:
                      </p>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#8B2500]/12 text-[#8B2500] dark:bg-amber-400/15 dark:text-amber-200 border border-amber-500/30">
                        Key: {getNitnemCompositeKey(nitnemFormSectionScope, sectionTitleInput.trim() || 'अध्याय_शीर्षक')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {NITNEM_SCOPE_META.map((meta) => {
                        const isSelectedScope = nitnemFormSectionScope === meta.scope;
                        return (
                          <button
                            key={meta.scope}
                            type="button"
                            onClick={() => {
                              setNitnemFormSectionScope(meta.scope);
                              setNitnemSelectedStubId('');
                              titleInputRef.current?.focus();
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif border transition cursor-pointer ${
                              isSelectedScope
                                ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                                : 'bg-white/80 dark:bg-zinc-900 border-amber-500/40 hover:bg-amber-500/15'
                            }`}
                          >
                            {meta.title.hi}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1 border-t border-amber-500/20 space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="text-[11px] font-bold font-serif text-amber-900 dark:text-amber-200">
                          २) {NITNEM_SCOPE_META.length}-खंड व सटीक अध्याय चुनें ({NITNEM_SCOPE_META.length}-Section + Chapter Dropdown — #1 से #{NITNEM_CANONICAL_CHAPTERS.length}):
                        </label>
                        {nitnemSelectedStubId && (
                          <span className="text-[10px] font-bold font-serif text-emerald-700 dark:text-emerald-300">
                            ✓ सटीक अध्याय लिंक्ड ({nitnemSelectedStubId})
                          </span>
                        )}
                      </div>
                      <select
                        value={nitnemSelectedStubId}
                        onChange={(e) => handleSelectCanonicalNitnemChapter(e.target.value)}
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="w-full px-3 py-2 rounded-xl border text-xs font-bold font-serif outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                      >
                        <option value="">
                          — {NITNEM_SCOPE_META.length} खंडों में से सटीक लक्ष्य अध्याय चुनें (स्वतः खंड व क्रम जुड़ जाएगा) —
                        </option>
                        {NITNEM_SCOPE_META.map((meta) => {
                          const groupChapters = NITNEM_CANONICAL_CHAPTERS.filter(
                            (ch) => ch.scope === meta.scope
                          );
                          return (
                            <optgroup
                              key={meta.scope}
                              label={`${meta.title.hi} (${groupChapters.length} अध्याय)`}
                            >
                              {groupChapters.map((ch) => {
                                const isSaved = nitnemSavedCanonicalIndexMap.has(ch.sectionId);
                                return (
                                  <option key={ch.sectionId} value={ch.sectionId}>
                                    #{ch.globalOrder}. {ch.titleHi} {isSaved ? '✓ (सेव्ड)' : '○ (नया)'}
                                  </option>
                                );
                              })}
                            </optgroup>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                )}

                {/* Bijak 11 Canonical Sections Selector (#1 to #11) */}
                {isBijakSlot && (
                  <div className="space-y-2 p-3 rounded-xl border border-amber-500/35 bg-amber-500/5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] font-bold font-serif text-[#8B2500] dark:text-amber-200">
                        बीजक का अंग चुनें (#1 रमैनी से #11 साखी तक) * — बीजक महिमा १००% सुरक्षित रहेगी:
                      </p>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#8B2500]/12 text-[#8B2500] dark:text-amber-200">
                        {bijakSectionIdInput}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto pr-1">
                      {BIJAK_11_SECTIONS.map((sec) => {
                        const isSel = bijakSectionIdInput === sec.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => {
                              setBijakSectionIdInput(sec.id);
                              if (!sectionTitleInput.trim()) {
                                setSectionTitleInput(`${sec.chapterNumber}. ${sec.title} (${sec.canonicalCountLabel.hi})`);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                              isSel
                                ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                                : 'bg-white/85 dark:bg-zinc-900 border-amber-500/35 hover:bg-amber-500/15'
                            }`}
                          >
                            <span className="text-[11px] font-bold font-serif block truncate">
                              #{sec.chapterNumber}. {sec.title}
                            </span>
                            <span className={`text-[9.5px] font-mono block ${isSel ? 'text-amber-200' : 'opacity-70'}`}>
                              {sec.canonicalCountLabel.hi}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Kabir Sagar 42 Chapters Selector (#1 to #42, Zero Page Counts) */}
                {isKabirSagarSlot && (
                  <div className="space-y-2 p-3 rounded-xl border border-amber-500/35 bg-amber-500/5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] font-bold font-serif text-[#8B2500] dark:text-amber-200">
                        कबीर सागर अध्याय चुनें (#1 ज्ञान सागर से #42 जीव धर्म बोध) * — #1 ज्ञान सागर सुरक्षित रहेगा:
                      </p>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#8B2500]/12 text-[#8B2500] dark:text-amber-200">
                        {ksSectionIdInput}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={ksSectionSearchQuery}
                      onChange={(e) => setKsSectionSearchQuery(e.target.value)}
                      placeholder="सागर या बोध खोजें (उदा. ज्ञान, अनुराग, सुमिरन)..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full px-3 py-1.5 rounded-lg border text-xs font-serif outline-none"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto pr-1">
                      {KABIR_SAGAR_BODHS.filter((b) => {
                        if (!ksSectionSearchQuery.trim()) return true;
                        const q = ksSectionSearchQuery.toLowerCase();
                        return b.title.toLowerCase().includes(q) || b.enTitle.toLowerCase().includes(q) || String(b.chapterNumber).includes(q);
                      }).map((bodh) => {
                        const isSel = ksSectionIdInput === bodh.id;
                        return (
                          <button
                            key={bodh.id}
                            type="button"
                            onClick={() => {
                              setKsSectionIdInput(bodh.id);
                              if (!sectionTitleInput.trim()) {
                                setSectionTitleInput(`${bodh.chapterNumber}. ${bodh.title}`);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                              isSel
                                ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                                : 'bg-white/85 dark:bg-zinc-900 border-amber-500/35 hover:bg-amber-500/15'
                            }`}
                          >
                            <span className="text-[11px] font-bold font-serif block truncate">
                              #{bodh.chapterNumber}. {bodh.title}
                            </span>
                            <span className={`text-[9.5px] font-serif block truncate ${isSel ? 'text-amber-200' : 'opacity-70'}`}>
                              {bodh.enTitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Sakhi Sangrah 60 Traditional Angas Selector (1. गुरुदेव को अंग to 60. अबिहड़ को अंग) */}
                {isSakhiSangrahSlot && (
                  <div className="space-y-2 p-3 rounded-xl border border-amber-500/35 bg-amber-500/5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] font-bold font-serif text-[#8B2500] dark:text-amber-200">
                        पावन अंग चुनें (1. गुरुदेव को अंग से 60. अबिहड़ को अंग तक) * — #1 गुरुदेव को अंग की सभी सुरक्षित साखियाँ अक्षुण्ण हैं:
                      </p>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#8B2500]/12 text-[#8B2500] dark:text-amber-200">
                        {sakhiAngIdInput}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={sakhiAngSearchQuery}
                      onChange={(e) => setSakhiAngSearchQuery(e.target.value)}
                      placeholder="अंग खोजें (उदा. गुरुदेव, सतगुरु, सुमिरन, अबिहड़)..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full px-3 py-1.5 rounded-lg border text-xs font-serif outline-none"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto pr-1">
                      {SAKHI_SANGRAH_ANG_METADATA.map((ang, idx) => ({ ...ang, num: idx + 1 })).filter((ang) => {
                        if (!sakhiAngSearchQuery.trim()) return true;
                        const q = sakhiAngSearchQuery.toLowerCase();
                        return ang.title.hi.toLowerCase().includes(q) || ang.title.en.toLowerCase().includes(q) || String(ang.num).includes(q);
                      }).map((ang) => {
                        const isSel = sakhiAngIdInput === ang.id;
                        return (
                          <button
                            key={ang.id}
                            type="button"
                            onClick={() => {
                              setSakhiAngIdInput(ang.id);
                              if (!sectionTitleInput.trim()) {
                                setSectionTitleInput(`${ang.num}. ${ang.title.hi}`);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                              isSel
                                ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                                : 'bg-white/85 dark:bg-zinc-900 border-amber-500/35 hover:bg-amber-500/15'
                            }`}
                          >
                            <span className="text-[11px] font-bold font-serif block truncate">
                              {ang.num}. {ang.title.hi}
                            </span>
                            <span className={`text-[9.5px] font-serif block truncate ${isSel ? 'text-amber-200' : 'opacity-70'}`}>
                              {ang.title.en}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor="easy-section-title"
                    className="block text-xs font-bold font-serif text-amber-950 dark:text-amber-200"
                  >
                    {isSakhiSangrahSlot ? 'साखी / अंग शीर्षक *' : 'खंड/अध्याय का शीर्षक *'}
                  </label>
                  <input
                    ref={titleInputRef}
                    id="easy-section-title"
                    type="text"
                    value={sectionTitleInput}
                    onChange={(e) => setSectionTitleInput(e.target.value)}
                    placeholder={
                      selectedSlotId === 'slot-1-nitnem'
                        ? 'उदा. मंगलाचरण / आरंभ वंदना / आरती - १'
                        : isSakhiSangrahSlot
                        ? 'उदा. १. गुरुदेव को अंग • पावन साखी'
                        : isBijakSlot
                        ? 'उदा. १. रमैनी (८४ पद्य) • दोहा १'
                        : isKabirSagarSlot
                        ? 'उदा. १. ज्ञान सागर • सतगुरु कबीर व धर्मदास संवाद'
                        : 'उदा. गुरुदेव को अंग / अध्याय १'
                    }
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-serif font-bold outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                {/* Kabir Sagar Dedicated Satsang Samvad Dialogue Builder */}
                {isKabirSagarSlot && (
                  <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/5 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200 flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4 text-amber-600" />
                        <span>सत्संग संवाद निर्माण (जिज्ञासा एवं सतगुरु वाणी)</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleSanitizeFormText}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/45 text-amber-950 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>✨ संवाद शुद्ध करें</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-amber-900 dark:text-amber-300">
                        🪷 प्रसंग पृष्ठभूमि (Context Note)
                      </label>
                      <textarea
                        rows={2}
                        value={ksPrasangInput}
                        onChange={(e) => setKsPrasangInput(e.target.value)}
                        placeholder="इस संवाद का संक्षिप्त प्रसंग लिखें (हम / हमें / हमारी सामूहिक रूप में)..."
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold font-serif text-amber-900 dark:text-amber-300">
                          💬 संवाद कड़ियाँ ({ksDialoguesInput.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setKsDialoguesInput((prev) => [
                              ...prev,
                              {
                                role: prev.length % 2 === 0 ? 'seeker' : 'satguru',
                                speakerHi:
                                  prev.length % 2 === 0
                                    ? 'धनी धर्मदास साहेब (जिज्ञासा)'
                                    : 'सतगुरु कबीर साहेब (सतगुरु वाणी)',
                                textHi: '',
                                embeddedVerseHi: '',
                              },
                            ])
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#8B2500] text-white text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>संवाद कड़ी जोड़ें</span>
                        </button>
                      </div>

                      {ksDialoguesInput.map((turn, tIdx) => (
                        <div
                          key={tIdx}
                          className="p-2.5 rounded-xl border border-amber-500/35 bg-white/70 dark:bg-zinc-900/70 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <select
                                value={turn.role}
                                onChange={(e) => {
                                  const nextRole = e.target.value as 'seeker' | 'satguru';
                                  setKsDialoguesInput((prev) =>
                                    prev.map((p, i) =>
                                      i === tIdx
                                        ? {
                                            ...p,
                                            role: nextRole,
                                            speakerHi:
                                              nextRole === 'satguru'
                                                ? 'सतगुरु कबीर साहेब (सतगुरु वाणी)'
                                                : 'धनी धर्मदास साहेब (जिज्ञासा)',
                                          }
                                        : p
                                    )
                                  );
                                }}
                                className="px-2 py-1 rounded-lg border border-amber-500/40 text-[11px] font-bold font-serif bg-white dark:bg-zinc-800"
                              >
                                <option value="seeker">🙋 जिज्ञासु / धनी धर्मदास साहेब</option>
                                <option value="satguru">🪷 सतगुरु कबीर साहेब</option>
                              </select>
                              <input
                                type="text"
                                value={turn.speakerHi}
                                onChange={(e) =>
                                  setKsDialoguesInput((prev) =>
                                    prev.map((p, i) => (i === tIdx ? { ...p, speakerHi: e.target.value } : p))
                                  )
                                }
                                placeholder="वक्ता का नाम"
                                className="px-2 py-1 rounded-lg border border-amber-500/30 text-[11px] font-serif bg-white dark:bg-zinc-800"
                              />
                            </div>
                            {ksDialoguesInput.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setKsDialoguesInput((prev) => prev.filter((_, i) => i !== tIdx))
                                }
                                className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                              >
                                हटाएं
                              </button>
                            )}
                          </div>

                          <textarea
                            rows={2}
                            value={turn.textHi}
                            onChange={(e) =>
                              setKsDialoguesInput((prev) =>
                                prev.map((p, i) => (i === tIdx ? { ...p, textHi: e.target.value } : p))
                              )
                            }
                            placeholder={
                              turn.role === 'seeker'
                                ? 'जिज्ञासु साधक / धर्मदास साहेब का प्रश्न लिखें...'
                                : 'सतगुरु कबीर साहेब का मधुर उपदेश/उत्तर लिखें...'
                            }
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2 rounded-lg border text-xs font-serif outline-none resize-y"
                          />

                          <textarea
                            rows={2}
                            value={turn.embeddedVerseHi}
                            onChange={(e) =>
                              setKsDialoguesInput((prev) =>
                                prev.map((p, i) => (i === tIdx ? { ...p, embeddedVerseHi: e.target.value } : p))
                              )
                            }
                            placeholder="पावन दोहा / चौपाई (वैकल्पिक, हाइलाइट बॉक्स में दिखेगा)..."
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2 rounded-lg border text-xs font-serif outline-none resize-y"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-amber-900 dark:text-amber-300">
                        ✨ गूढ़ रहस्य एवं व्यावहारिक दृष्टांत (Deep Insight & Example)
                      </label>
                      <textarea
                        rows={2}
                        value={ksDeepInsightInput}
                        onChange={(e) => setKsDeepInsightInput(e.target.value)}
                        placeholder="जीवन के सरल उदाहरण के साथ गूढ़ रहस्य लिखें..."
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-emerald-900 dark:text-emerald-300">
                        🌿 आज का जीवन सूत्र और अनुशासन (Daily Discipline)
                      </label>
                      <textarea
                        rows={2}
                        value={ksDailyDisciplineInput}
                        onChange={(e) => setKsDailyDisciplineInput(e.target.value)}
                        placeholder="आज हम अपने जीवन में कौन-सा पावन संकल्प अपनाएं..."
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label
                      htmlFor="easy-section-lines"
                      className="block text-xs font-bold font-serif text-amber-950 dark:text-amber-200"
                    >
                      {isSakhiSangrahSlot
                        ? 'मूल साखी (Original Sakhi Couplet) *'
                        : isKabirSagarSlot
                        ? 'मुख्य संकलित वाणी / दोहे (वैकल्पिक यदि संवाद भरा हो)'
                        : 'मुख्य वाणी/पाठ *'}{' '}
                      <span className="font-normal opacity-75">(हर नई लाइन अपने आप अलग पंक्ति बनेगी)</span>
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {sanitizeFeedback && (
                        <span className="text-[11px] font-bold font-serif text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                          {sanitizeFeedback}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const raw = sectionLinesInput.trim();
                          if (!raw) return;
                          setSectionLinesInput(applySacredFraming(raw, language).full);
                        }}
                        className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-900 dark:text-rose-200 text-[11px] font-bold font-serif cursor-pointer"
                        title="🌹।। सत्यनाम ।।🌹 व ।। साहेब बंदगी साहेब ।। 🙏 फ़्रेम जोड़ें (बिना दोहराव के)"
                      >
                        🌹 मंत्र फ़्रेम
                      </button>
                      <button
                        type="button"
                        id="admin-sanitize-text-btn"
                        onClick={handleSanitizeFormText}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/45 text-amber-950 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 transition cursor-pointer shadow-2xs"
                        title="सद्गुरु->सतगुरु, सतनाम->सत्यनाम, साहब->साहेब, विराम चिह्न व दोहराए शब्द स्वतः शुद्ध करें"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                        <span>✨ वाणी शुद्ध करें</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="easy-section-lines"
                    rows={isKabirSagarSlot ? 3 : 6}
                    value={sectionLinesInput}
                    onChange={(e) => setSectionLinesInput(e.target.value)}
                    placeholder={
                      isSakhiSangrahSlot
                        ? 'यहाँ मूल साखी (दोहा) की पंक्तियाँ लिखें...\n(प्रत्येक चरण नई पंक्ति में लिखें)'
                        : 'यहाँ पावन वाणी, साखी या पाठ हिंदी में लिखें...\n(प्रत्येक दोहा या चौपाई नई पंक्ति में लिखें)'
                    }
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className={`w-full p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none focus:ring-2 focus:ring-amber-500/40 resize-y ${isKabirSagarSlot ? 'min-h-[90px]' : 'min-h-[160px]'}`}
                  />
                </div>

                {/* Shabdarth & Chintan Commentary Fields (Bijak, Sakhi Sangrah & Slot #1 Nitnem) */}
                {(isBijakSlot || isSakhiSangrahSlot || selectedSlotId === 'slot-1-nitnem') && (
                  <div className="p-3 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-2.5">
                    <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200 block">
                      {selectedSlotId === 'slot-1-nitnem'
                        ? '📖 नितनेम गुटका साहेब पावन व्याख्या (शब्दार्थ, चिंतन एवं ऑडियो/मीडिया लिंक)'
                        : isSakhiSangrahSlot
                        ? '📖 साखी संग्रह ५-चरणीय पावन व्याख्या (शब्दार्थ, भावार्थ, चिंतन, आचरण एवं समर्पण प्रार्थना)'
                        : '📖 बीजक ५-चरणीय पावन व्याख्या (१. शब्दार्थ से ५. समर्पण प्रार्थना तक)'}
                    </span>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-amber-900 dark:text-amber-300">
                        १. शब्दार्थ (Word-by-Word Meanings — प्रति पंक्ति: शब्द : अर्थ)
                      </label>
                      <textarea
                        rows={2}
                        value={bijakShabdarthInput}
                        onChange={(e) => setBijakShabdarthInput(e.target.value)}
                        placeholder={'अंतर ज्योति : हृदय के भीतर आत्म-ज्ञान का प्रकाश\nसत्यनाम : आदि-अनादि अविनाशी सारनाम'}
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-blue-900 dark:text-blue-300">
                        💭 ३. दैनिक चिंतन एवं आत्म-मनन (Daily Self-Reflection)
                      </label>
                      <textarea
                        rows={2}
                        value={bijakChintanInput}
                        onChange={(e) => setBijakChintanInput(e.target.value)}
                        placeholder="आत्म-निरीक्षण हेतु दैनिक चिंतन प्रश्न (हम / हमें / हमारी रूप में)..."
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-emerald-900 dark:text-emerald-300">
                        🌿 ४. व्यावहारिक आचरण एवं जीवन उपयोग (Practical Life Application)
                      </label>
                      <textarea
                        rows={2}
                        value={bijakAcharanaInput}
                        onChange={(e) => setBijakAcharanaInput(e.target.value)}
                        placeholder="दैनिक जीवन में अपनाने योग्य आचरण..."
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold font-serif text-purple-900 dark:text-purple-300">
                        🙏 ५. समर्पण एवं पावन प्रार्थना (Prayer of Surrender)
                      </label>
                      <textarea
                        rows={2}
                        value={bijakSamarpanInput}
                        onChange={(e) => setBijakSamarpanInput(e.target.value)}
                        placeholder="हे सतगुरु कबीर साहेब! हमें सत्यनाम का बल प्रदान करें..."
                        style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                        className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor="easy-section-bhavarth"
                    className="block text-xs font-bold font-serif text-amber-950 dark:text-amber-200"
                  >
                    {isBijakSlot || isSakhiSangrahSlot
                      ? '📖 २. भावार्थ (Simple Spiritual Meaning)'
                      : 'सरल भावार्थ एवं जीवन संदेश'}{' '}
                    <span className="font-normal opacity-75">(Renders inside the Bhavarth card)</span>
                  </label>
                  <textarea
                    id="easy-section-bhavarth"
                    rows={3}
                    value={sectionBhavarthInput}
                    onChange={(e) => setSectionBhavarthInput(e.target.value)}
                    placeholder={'यहाँ इस खंड या दोहे का सरल भावार्थ/जीवन संदेश लिखें...'}
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none focus:ring-2 focus:ring-amber-500/40 resize-y min-h-[120px]"
                  />
                </div>

                {(isKabirSagarSlot || selectedSlotId === 'slot-1-nitnem') && (
                  <div className="space-y-1">
                    <label className="block text-xs font-bold font-serif text-amber-950 dark:text-amber-200">
                      ਪੰਜਾਬੀ ਸਰਲ ਭਾਵਾਰਥ (Punjabi Bhavarth — Optional, auto-transliterates if empty)
                    </label>
                    <textarea
                      rows={selectedSlotId === 'slot-1-nitnem' ? 3 : 2}
                      value={ksSaralBhavarthPbInput}
                      onChange={(e) => setKsSaralBhavarthPbInput(e.target.value)}
                      placeholder="ਪੰਜਾਬੀ ਵਿੱਚ ਸਰਲ ਭਾਵਾਰਥ..."
                      style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="w-full p-2.5 rounded-xl border text-xs font-serif outline-none resize-y"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor="easy-section-english"
                    className="block text-xs font-bold font-serif text-amber-950 dark:text-amber-200"
                  >
                    English Translation & Meaning <span className="font-normal opacity-75">(Renders in English Translation box)</span>
                  </label>
                  <textarea
                    id="easy-section-english"
                    rows={2}
                    value={sectionEnglishInput}
                    onChange={(e) => setSectionEnglishInput(e.target.value)}
                    placeholder={'Enter English translation or summary here (never repeats raw Hindi text if left empty)...'}
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none focus:ring-2 focus:ring-amber-500/40 resize-y min-h-[110px]"
                  />
                </div>

                {(selectedSlotId === 'slot-31-audio-library' ||
                  selectedSlotId === 'slot-32-satsang-video' ||
                  selectedSlotId === 'slot-1-nitnem') && (
                  <div className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/5 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold font-serif text-emerald-800 dark:text-emerald-300">
                      {selectedSlotId === 'slot-32-satsang-video' ? (
                        <Video className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Music className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {selectedSlotId === 'slot-32-satsang-video'
                          ? 'स्लॉट #32 पावन सत्संग वीडियो जोड़ें (.mp4 / .webm फ़ोन से अपलोड)'
                          : 'स्लॉट #31 ऑडियो भजन जोड़ें (.mp3 / .wav फ़ोन से अपलोड)'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={sectionAudioArtistInput}
                        onChange={(e) => setSectionAudioArtistInput(e.target.value)}
                        placeholder="वक्ता / गायक (उदा. पूज्य पंथ श्री हुजूर आचार्य श्री)"
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="px-2.5 py-2 rounded-lg border text-xs font-serif outline-none"
                      />
                      <select
                        value={sectionAudioCategoryInput}
                        onChange={(e) => setSectionAudioCategoryInput(e.target.value as 'satsang' | 'granth' | 'bhajan')}
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="px-2.5 py-2 rounded-lg border text-xs font-serif font-bold outline-none cursor-pointer"
                      >
                        <option value="satsang">सत्संग / प्रवचन</option>
                        <option value="granth">ग्रंथ पाठ</option>
                        <option value="bhajan">भजन / आरती</option>
                      </select>
                      <input
                        type="text"
                        value={sectionAudioDurationInput}
                        onChange={(e) => setSectionAudioDurationInput(e.target.value)}
                        placeholder="अवधि (05:00)"
                        style={{
                          backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                          borderColor: theme.cardBorder,
                          color: theme.textPrimary,
                        }}
                        className="px-2.5 py-2 rounded-lg border text-xs font-mono outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                      <label className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl border-2 border-dashed border-emerald-600/60 bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer text-xs font-bold font-serif shadow-xs transition">
                        <Upload className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {isPinningSlotAudio
                            ? 'ऑफ़लाइन सहेजा जा रहा है...'
                            : '📁 फ़ोन/डिवाइस से फ़ाइल चुनें (Upload Offline File)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,audio/*,video/*"
                          className="hidden"
                          onChange={handleSlotAudioFileSelected}
                        />
                      </label>
                      <div className="flex items-center gap-1.5">
                        <Link2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                        <input
                          type="text"
                          value={sectionAudioUrlInput}
                          onChange={(e) => setSectionAudioUrlInput(e.target.value)}
                          placeholder="offline-media://... या स्थानीय पथ"
                          style={{
                            backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                            borderColor: theme.cardBorder,
                            color: theme.textPrimary,
                          }}
                          className="w-full min-h-[44px] px-2.5 py-2 rounded-lg border text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#8B2500] hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {editingIndex !== null || editingId ? (
                      <>
                        <Save className="w-4 h-4 shrink-0" />
                        <span>{isSaving ? 'सहेजा जा रहा है...' : 'बदलाव सहेजें'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>{isSaving ? 'जोड़ा जा रहा है...' : '+ नया खंड जोड़ें'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Unified Saved + Built-in Slot Manager List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4
                    style={{ color: theme.sacredMaroon }}
                    className="text-xs sm:text-sm font-black font-serif"
                  >
                    स्लॉट #{selectedSlotMeta.slotNumber} — जोड़े गए ({itemsList.length}) + मूल पाठ ({displayedBuiltinUnifiedItems.length})
                  </h4>

                  <input
                    type="text"
                    value={itemSearchQuery}
                    onChange={(e) => {
                      setItemSearchQuery(e.target.value);
                      setVisibleUnifiedCount(40);
                    }}
                    placeholder="पाठ या पंक्ति खोजें..."
                    style={{
                      backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="px-3 py-1.5 rounded-xl border text-xs font-serif outline-none min-w-[180px]"
                  />
                </div>

                {/* Nitnem Section Filter Pills + 1-Click Duplicate Cleanup */}
                {selectedSlotId === 'slot-1-nitnem' && (
                  <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-xs font-bold font-serif text-amber-900 dark:text-amber-200">
                        नितनेम खंड फ़िल्टर (Filter by Section) — {itemsList.length} सेव्ड अध्याय:
                      </p>
                      <button
                        type="button"
                        onClick={handleRemoveNitnemDuplicates}
                        disabled={isSaving || itemsList.length === 0}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold font-serif border transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5 ${
                          nitnemDuplicateInfo.removedCount > 0
                            ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-700 shadow-xs'
                            : 'bg-white/90 dark:bg-zinc-900 border-amber-500/45 text-amber-950 dark:text-amber-200 hover:bg-amber-500/15'
                        }`}
                      >
                        <span>🧹 डुप्लिकेट हटाएं (Remove Duplicate Entries)</span>
                        {nitnemDuplicateInfo.removedCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-white/25 text-[10px] font-mono">
                            {itemsList.length} → {nitnemDuplicateInfo.cleaned.length}
                          </span>
                        )}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'all', label: 'सभी खण्ड (All)' },
                        { id: 'prabhat-path', label: '१. प्रभात' },
                        { id: 'sandhya-path', label: '२. मूल संध्या' },
                        { id: 'gayatri', label: '३. गायत्री' },
                        { id: 'poonam-mahatmya', label: '४. पूनो' },
                        { id: 'chalisa', label: '५. चालीसा' },
                        { id: 'barahmasi', label: '६. बारहमासी' },
                        { id: 'teesa-yantra', label: '७. तीसा यंत्र' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setNitnemSectionFilter(tab.id);
                            setVisibleUnifiedCount(40);
                            if (editingIndex === null && !editingId && tab.id !== 'all') {
                              setNitnemFormSectionScope(getScopeFromCategoryId(tab.id));
                            }
                          }}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold font-serif border transition cursor-pointer ${
                            nitnemSectionFilter === tab.id
                              ? 'bg-[#8B2500] text-white border-[#8B2500]'
                              : 'bg-white/80 dark:bg-zinc-900 border-amber-500/40 text-amber-950 dark:text-amber-200 hover:bg-amber-500/15'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {visibleDeletedIds.length > 0 && (
                  <div className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
                    <span className="font-bold text-amber-900 dark:text-amber-200">
                      हटाए गए मूल पाठ ({visibleDeletedIds.length}):
                    </span>
                    {visibleDeletedIds.slice(0, 6).map((delId) => (
                      <button
                        key={delId}
                        type="button"
                        onClick={() => handleRestoreAnyBuiltinItem(delId)}
                        className="px-2 py-0.5 rounded-lg bg-white/80 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-200 font-bold cursor-pointer hover:bg-amber-500/20"
                      >
                        ↺ {formatDeletionTombstoneLabel(delId)} बहाल करें
                      </button>
                    ))}
                  </div>
                )}

                {displayedItemsList.length === 0 && displayedBuiltinUnifiedItems.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl border border-dashed border-amber-500/35 space-y-2">
                    <BookOpen className="w-8 h-8 mx-auto text-amber-600 opacity-60" />
                    <p className="text-xs font-serif opacity-80">
                      {itemsList.length === 0 && unifiedSlotItems.length === 0
                        ? 'इस स्लॉट में अभी कोई पाठ नहीं है। ऊपर दिए गए बॉक्स में शीर्षक व वाणी लिखकर "+ नया खंड जोड़ें" दबाएं।'
                        : 'इस खोज या फ़िल्टर में कोई पाठ नहीं मिला।'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {displayedItemsList.length > 0 && (
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-bold font-serif text-emerald-800 dark:text-emerald-300">
                          प्रशासक द्वारा जोड़े गए पाठ ({displayedItemsList.length}):
                        </p>
                        {displayedItemsList.map((item, filteredIdx) => {
                          const realIdx = itemsList.indexOf(item);
                          const parentInfo = selectedSlotId === 'slot-1-nitnem' ? getNitnemParentInfo(item) : null;
                          const compositeKeyLabel =
                            selectedSlotId === 'slot-1-nitnem' && parentInfo
                              ? item.compositeKey || getNitnemCompositeKey(parentInfo.scope, item.title)
                              : null;
                          return (
                            <div
                              key={compositeKeyLabel || item.id || `${item.title}-${realIdx}`}
                              style={{
                                backgroundColor: editingIndex === realIdx ? (isDarkMode ? '#241B12' : '#FFFBEB') : theme.cardBg,
                                borderColor: editingIndex === realIdx ? theme.accentGold : theme.cardBorder,
                              }}
                              className="p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs transition"
                            >
                              <div className="space-y-1 min-w-0 flex-1">
                                {parentInfo && (
                                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold font-serif bg-amber-600/20 text-amber-900 dark:text-amber-200 border border-amber-600/30">
                                      {parentInfo.hi}
                                    </span>
                                    {compositeKeyLabel && (
                                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono bg-stone-500/10 text-stone-700 dark:text-stone-300 border border-stone-500/20">
                                        {compositeKeyLabel}
                                      </span>
                                    )}
                                  </div>
                                )}
                                {isSakhiSangrahSlot && (() => {
                                  const matchedAngIdx = item.sectionId
                                    ? SAKHI_SANGRAH_ANG_METADATA.findIndex((a) => a.id === item.sectionId)
                                    : 0;
                                  const angIdx = matchedAngIdx >= 0 ? matchedAngIdx : 0;
                                  const angMeta = SAKHI_SANGRAH_ANG_METADATA[angIdx];
                                  return (
                                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold font-serif bg-amber-600/20 text-amber-900 dark:text-amber-200 border border-amber-600/30">
                                        अंग #{angIdx + 1}: {angMeta.title.hi}
                                      </span>
                                    </div>
                                  );
                                })()}
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="px-2 py-0.5 rounded text-[11px] font-black bg-[#8B2500] text-white shrink-0">
                                    #{filteredIdx + 1}
                                  </span>
                                  <h5 className="font-serif font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                                    {item.title}
                                  </h5>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shrink-0">
                                    {item.lines.length} पंक्तियाँ
                                  </span>
                                </div>
                                {item.lines.length > 0 && (
                                  <p className="text-xs font-serif opacity-80 line-clamp-2 leading-relaxed">
                                    {item.lines.slice(0, 2).join(' · ')}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <input
                                  type="number"
                                  min={1}
                                  title="क्रम संख्या बदलें (Edit Order #)"
                                  defaultValue={item.order || realIdx + 1}
                                  key={`ord-${item.id || realIdx}-${item.order || realIdx + 1}`}
                                  onBlur={(e) => {
                                    const val = Number(e.target.value);
                                    if (Number.isFinite(val) && val >= 1 && val !== (item.order || realIdx + 1)) {
                                      handleSetLoadedItemOrder(realIdx, val);
                                    }
                                  }}
                                  style={{
                                    backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                                    borderColor: theme.cardBorder,
                                    color: theme.textPrimary,
                                  }}
                                  className="w-12 h-8 px-1.5 rounded-lg border text-xs font-mono font-bold text-center outline-none"
                                />
                                <button
                                  type="button"
                                  disabled={realIdx === 0 || isSaving}
                                  onClick={() => handleMoveLoadedItem(realIdx, -1)}
                                  title="ऊपर ले जाएं (Move Up)"
                                  className="min-h-[34px] w-8 rounded-lg border border-amber-500/35 hover:bg-amber-500/15 flex items-center justify-center cursor-pointer disabled:opacity-35"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={realIdx === itemsList.length - 1 || isSaving}
                                  onClick={() => handleMoveLoadedItem(realIdx, 1)}
                                  title="नीचे ले जाएं (Move Down)"
                                  className="min-h-[34px] w-8 rounded-lg border border-amber-500/35 hover:bg-amber-500/15 flex items-center justify-center cursor-pointer disabled:opacity-35"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEditLoadedItem(realIdx)}
                                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/35 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>✏️ संपादित करें</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLoadedItem(realIdx)}
                                  disabled={isSaving}
                                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-bold font-serif flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>🗑️ हटाएं</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Always-Visible Built-in Preloaded Items for Full Edit / Delete / Restore */}
                    {displayedBuiltinUnifiedItems.length > 0 && (
                      <div className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2.5">
                        <p className="text-xs font-bold font-serif text-amber-900 dark:text-amber-200">
                          ऐप में पहले से लोड मूल पाठ ({displayedBuiltinUnifiedItems.length}) — किसी भी पाठ को संपादित या हटाएं:
                        </p>
                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                          {displayedBuiltinUnifiedItems.slice(0, visibleUnifiedCount).map((bItem, bIdx) => {
                            const isOverridden = Boolean(slotOverrides[bItem.id]);
                            const isEditingThis = editingBuiltinSource && editingId === bItem.id;
                            const bParent =
                              selectedSlotId === 'slot-1-nitnem'
                                ? getNitnemParentInfo({
                                    id: bItem.id,
                                    sectionId: bItem.sectionId,
                                    compositeKey: bItem.compositeKey,
                                    title: bItem.title.hi,
                                    lines: bItem.lines.hi,
                                  })
                                : null;
                            return (
                              <div
                                key={bItem.compositeKey || bItem.id || bIdx}
                                style={{
                                  backgroundColor: isEditingThis ? (isDarkMode ? '#241B12' : '#FFFBEB') : theme.cardBg,
                                  borderColor: isEditingThis ? theme.accentGold : theme.cardBorder,
                                }}
                                className="p-2.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                    {bParent && (
                                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold font-serif bg-amber-600/15 text-amber-900 dark:text-amber-200">
                                        {bParent.hi}
                                      </span>
                                    )}
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                        isOverridden
                                          ? 'bg-blue-500/15 text-blue-800 dark:text-blue-200 border border-blue-500/30'
                                          : 'bg-stone-500/10 text-stone-700 dark:text-stone-300'
                                      }`}
                                    >
                                      {isOverridden ? 'संपादित मूल पाठ' : 'मूल पाठ'}
                                    </span>
                                  </div>
                                  <p className="text-xs font-bold font-serif truncate">{bItem.title.hi}</p>
                                  <p className="text-[11px] font-serif opacity-75 truncate">
                                    {bItem.lines.hi.length > 0
                                      ? bItem.lines.hi.slice(0, 2).join(' · ')
                                      : 'पाठ संपादन हेतु उपलब्ध'}
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleEditUnifiedBuiltinItem(bItem)}
                                    className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/35 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                    <span>✏️ संपादित करें</span>
                                  </button>
                                  {isOverridden && (
                                    <button
                                      type="button"
                                      onClick={() => handleRestoreAnyBuiltinItem(bItem.id)}
                                      disabled={isSaving}
                                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-stone-500/10 hover:bg-stone-500/20 border border-stone-500/30 text-xs font-bold font-serif cursor-pointer"
                                    >
                                      ↺ बहाल करें
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAnyBuiltinItem(bItem.id, bItem.title.hi)}
                                    disabled={isSaving}
                                    className="min-h-[34px] px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-bold font-serif flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>🗑️ हटाएं</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {displayedBuiltinUnifiedItems.length > visibleUnifiedCount && (
                          <div className="text-center pt-1">
                            <button
                              type="button"
                              onClick={() => setVisibleUnifiedCount((prev) => prev + 40)}
                              className="px-4 py-1.5 rounded-xl border border-amber-600/40 bg-amber-500/15 text-xs font-bold font-serif cursor-pointer"
                            >
                              +40 और दिखाएं (शेष {displayedBuiltinUnifiedItems.length - visibleUnifiedCount})
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Secondary Advanced JSON Mode preserving [ { "title": "...", "lines": ["..."] } ] */
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label
                  style={{ color: theme.sacredMaroon }}
                  className="text-xs sm:text-sm font-bold font-serif flex items-center gap-1.5"
                >
                  <FileJson className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                  <span>JSON कोड मोड — संरचना: [ &#123; "title": "...", "lines": ["..."] &#125; ]</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {sanitizeFeedback && (
                    <span className="text-[11px] font-bold font-serif text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                      {sanitizeFeedback}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSanitizeFormText}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/45 text-amber-950 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 transition cursor-pointer shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                    <span>✨ वाणी शुद्ध करें</span>
                  </button>
                </div>
              </div>

              <textarea
                value={jsonInput}
                onChange={(e) => {
                  setJsonInput(e.target.value);
                  setItemsList(parseJsonToEasyItems(e.target.value));
                  if (isUlatbansiSlot) {
                    setUlatbansiOverridesList(parseSlot6RawToItems(e.target.value));
                  }
                  if (isSggsSlot) {
                    setSggsItemsList(parseSggsJsonToItems(e.target.value, selectedSlotId, selectedSggsChapterNum));
                  }
                  setActionError(null);
                }}
                rows={11}
                spellCheck={false}
                placeholder={'[\n  {\n    "title": "१. प्रभात (प्रातः) पाठ",\n    "lines": ["साहेब बंदगी साहेब", "सत्यनाम सिमरन"]\n  }\n]'}
                style={{
                  backgroundColor: isDarkMode ? '#110E0B' : '#FFFDF8',
                  borderColor: !jsonInput.trim() || validation.valid ? '#16A34A' : '#DC2626',
                  color: theme.textPrimary,
                }}
                className="w-full p-3 rounded-xl border font-mono text-xs leading-relaxed outline-none focus:ring-2 focus:ring-amber-500/40 resize-y min-h-[220px]"
              />

              {jsonInput.trim() && (
                validation.valid ? (
                  <div className="p-2.5 rounded-xl border border-emerald-600/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 text-xs font-bold font-serif flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{validation.summaryHi}</span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl border border-red-600/40 bg-red-500/10 text-red-900 dark:text-red-200 text-xs font-bold font-serif flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{validation.errorHi || 'अमान्य JSON प्रारूप'}</span>
                  </div>
                )
              )}
            </div>
          )}

          {/* Purge Confirm Prompt */}
          {showPurgeConfirm && (
            <div className="p-3.5 rounded-xl border border-red-600/50 bg-red-500/10 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-bold font-serif text-red-900 dark:text-red-200">
                  क्या आप वाकई सभी {totalSlots} स्लॉट्स का कस्टम डेटा हटाना चाहते हैं? (मूल अंतर्निहित ग्रंथ सुरक्षित रहेंगे)
                </p>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPurgeConfirm(false)}
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif cursor-pointer"
                >
                  रद्द करें
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setIsSaving(true);
                    await purgeAllInjectedSlots();
                    setJsonInput('');
                    setItemsList([]);
                    setSggsItemsList([]);
                    setUlatbansiOverridesList([]);
                    setShowPurgeConfirm(false);
                    refreshStatuses();
                    refreshUnifiedSlotState(selectedSlotMeta.slotNumber);
                    setIsSaving(false);
                    showSuccessToast('✓ सभी स्लॉट्स रिक्त कर दिए गए!');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold font-serif cursor-pointer"
                >
                  हाँ, सभी रिक्त करें
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons inside scrollable content flow at bottom (no mobile keyboard squishing) */}
          {cmsMode !== 'video_studio' && (
            <div
              style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
              className="p-3.5 sm:p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 mt-6 mb-2"
            >
              <button
                type="button"
                onClick={() => setShowPurgeConfirm(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-600/45 bg-red-500/10 text-red-800 dark:text-red-300 text-xs font-bold font-serif hover:bg-red-500/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>सभी स्लॉट्स रीसेट करें</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPublishingGitHub}
                  onClick={async () => {
                    setGithubPublishBanner(null);
                    setIsPublishingGitHub(true);
                    try {
                      const savedCfg = saveGitHubSyncConfig(githubConfig);
                      setGithubConfig(savedCfg);
                      const jsonStr = exportAllAdminOverridesJsonString();
                      const res = await publishAdminOverridesToGitHub(savedCfg, jsonStr);
                      if (res.ok) {
                        setGithubPublishBanner({
                          type: 'success',
                          text: res.message,
                          commitUrl: res.commitUrl,
                        });
                        showSuccessToast(res.message);
                      } else {
                        setGithubPublishBanner({
                          type: 'error',
                          text: res.error || res.message,
                        });
                        setIsGitHubPanelExpanded(true);
                        setActionError(res.error || res.message);
                      }
                    } finally {
                      setIsPublishingGitHub(false);
                    }
                  }}
                  className="min-h-[42px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center gap-2 shadow-md transition cursor-pointer disabled:opacity-50"
                >
                  {isPublishingGitHub ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Github className="w-4 h-4 shrink-0" />
                  )}
                  <span>{isPublishingGitHub ? 'Publishing...' : 'Publish to GitHub'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving || (cmsMode === 'raw' && Boolean(jsonInput.trim()) && !validation.valid)}
                  onClick={handleInject}
                  className="min-h-[42px] px-6 py-2.5 rounded-xl bg-[#8B2500] hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center gap-2 shadow-md transition cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{isSaving ? 'सहेजा जा रहा है...' : '💾 ऐप में सेव व लागू करें'}</span>
                </button>
              </div>
            </div>
          )}
          </>
          )}
          </>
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
