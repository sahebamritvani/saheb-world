import { GranthChapter, GranthVerse, LocalizedText } from '../data/granths/granthTypes';
import { AppView, NitnemSection, NitnemVersePair, Sakhi } from '../types';
import {
  SggsKabirVerse,
  SggsSectionSlotId,
  SGGS_21_CHAPTERS,
  resolveVerseChapterNumber,
} from '../data/sggsKabirMetadata';
import { devanagariToGurmukhi } from './transliteration';
import {
  sanitizeSacredText,
  sanitizePunjabiSacredText,
  sanitizeEnglishSacredText,
  autoCorrectSacredText,
  enforceCollectivePronouns,
  gurmukhiToDevanagari,
  devanagariToRoman,
  stripSmartPasteTags,
} from '../utils/textSanitizer';
import {
  PINNED_CORE_CONFIG,
  RAW_CLEARED_TOMBSTONE,
  SAHEB_LOCAL_STORAGE_KEY,
  SLOT_CATEGORY_SLOTS,
  SLOT_REGISTRY,
  Slot33SubMode,
  SlotCategoryKey,
  SlotRecordType,
  SlotRegistryEntry,
  TemplateType,
  clearOrDeleteSlotPayloadItems,
  computeDeterministicKey,
  deduplicateSlotRawItems,
  extractRawItemsFromJson,
  getBundledBackupData,
  getRecordTypeForSlot,
  getSlotBuiltinOverrides,
  getSlotCategory,
  getSlotDeletedIds,
  getSlotRecord,
  getTemplateTypeForSlot,
  hydrateSahebMasterStore,
  isDummySlot1Item,
  isRawItemDeleted,
  purgeAllSlotsData,
  purgeSlotData,
  purifyCommentaryText as masterPurifyCommentaryText,
  refreshSahebStoreFromLocalStorage,
  resetSlotToCanonicalPayload,
  resolveCanonicalSlotId,
  resolveSlotNumber,
  sanitizeRawPayloadTags,
  setSlotInjectedPayload,
  stripDummySlot1Items,
} from '../utils/sahebDataStore';
import { BANDICHHOD_VANDANA_RECORD } from '../data/bandichhodVandana';
import { NITNEM_SECTION_STUBS } from '../data/nitnemData';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot, deleteField, collection, deleteDoc, query, limit } from 'firebase/firestore';
import { mapCloudinaryToLocalAsset } from './offlineMediaStore';

import {
  ADMIN_SLOTS_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  OPEN_ADMIN_INJECTOR_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  purifyCommentaryText,
} from '../utils/sahebEvents';

export {
  ADMIN_SLOTS_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  OPEN_ADMIN_INJECTOR_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  purifyCommentaryText,
  PINNED_CORE_CONFIG,
  SLOT_CATEGORY_SLOTS,
  SLOT_REGISTRY,
  computeDeterministicKey,
  getRecordTypeForSlot,
  getSlotCategory,
  getTemplateTypeForSlot,
};
export type { Slot33SubMode, SlotCategoryKey, SlotRecordType, SlotRegistryEntry, TemplateType };

export function numericalSortScore(a: any, b: any): number {
  const chA = Number(a.chapterNumber ?? a.chapterNum ?? 0) || 0;
  const chB = Number(b.chapterNumber ?? b.chapterNum ?? 0) || 0;
  if (chA !== chB) return chA - chB;

  const getOrd = (x: any) => {
    const val =
      x.orderNumber ??
      x.ruleNumber ??
      x.vanshNumber ??
      x.shabadNumber ??
      x.sakhiNumber ??
      x.sectionIndex ??
      x.order ??
      x.index ??
      999999;
    const n = Number(val);
    return Number.isFinite(n) ? n : 999999;
  };

  return getOrd(a) - getOrd(b);
}

export type NitnemSectionScopeId =
  | 'vandana'
  | 'prabhat'
  | 'sandhya'
  | 'gayatri'
  | 'poonam'
  | 'chalisa'
  | 'barahmasi'
  | 'teesa';

export const NITNEM_SCOPE_META: Array<{
  scope: NitnemSectionScopeId;
  categoryId: NonNullable<NitnemSection['majorCategoryId']>;
  title: { hi: string; pb: string; en: string };
}> = [
  { scope: 'vandana', categoryId: 'vandana', title: { hi: '०. बंदीछोड़ वंदना', pb: '੦. ਬੰਦੀਛੋੜ ਵੰਦਨਾ', en: '0. Bandichhod Vandana' } },
  { scope: 'prabhat', categoryId: 'prabhat-path', title: { hi: '१. प्रभात (प्रातः) पाठ', pb: '੧. ਪ੍ਰਭਾਤ (ਪ੍ਰਾਤਹ) ਪਾਠ', en: '1. Prabhat (Morning) Path' } },
  { scope: 'sandhya', categoryId: 'sandhya-path', title: { hi: '२. मूल संध्या पाठ', pb: '੨. ਮੂਲ ਸੰਧਿਆ ਪਾਠ', en: '2. Mool Sandhya (Evening) Path' } },
  { scope: 'gayatri', categoryId: 'gayatri', title: { hi: '३. गायत्री', pb: '੩. ਗਾਇਤਰੀ', en: '3. Gayatri Path' } },
  { scope: 'poonam', categoryId: 'poonam-mahatmya', title: { hi: '४. पूनो महात्म्य पाठ', pb: '੪. ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ', en: '4. Poonam Mahatmya Path' } },
  { scope: 'chalisa', categoryId: 'chalisa', title: { hi: '५. सतगुरु कबीर चालीसा पाठ', pb: '੫. ਸਤਗੁਰੂ ਕਬੀਰ ਚਾਲੀਸਾ ਪਾਠ', en: '5. Satguru Kabir Chalisa Path' } },
  { scope: 'barahmasi', categoryId: 'barahmasi', title: { hi: '६. बारहमासी पाठ', pb: '੬. ਬਾਰਹਮਾਸੀ ਪਾਠ', en: '6. Barahmasi Path' } },
  { scope: 'teesa', categoryId: 'teesa-yantra', title: { hi: '७. तीसा यंत्र', pb: '੭. ਤੀਸਾ ਯੰਤਰ', en: '7. Teesa Yantra' } },
];

export function getScopeFromCategoryId(categoryId?: string): NitnemSectionScopeId {
  const matched = NITNEM_SCOPE_META.find((m) => m.categoryId === categoryId || m.scope === categoryId);
  return matched ? matched.scope : 'prabhat';
}

export function getCategoryMetaForScope(scope: NitnemSectionScopeId) {
  return NITNEM_SCOPE_META.find((m) => m.scope === scope) || NITNEM_SCOPE_META[0];
}

const INDIC_DIGIT_MAP: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '੦': '0', '੧': '1', '੨': '2', '੩': '3', '੪': '4',
  '੫': '5', '੬': '6', '੭': '7', '੮': '8', '੯': '9',
};

export function toAsciiDigits(text: string): string {
  return String(text || '').replace(/[०-९੦-੯]/g, (ch) => INDIC_DIGIT_MAP[ch] ?? ch);
}

export interface CanonicalNitnemChapter {
  globalOrder: number;
  sectionOrder: number;
  scope: NitnemSectionScopeId;
  categoryId: NonNullable<NitnemSection['majorCategoryId']>;
  categoryTitleHi: string;
  subId: string;
  sectionId: string;
  titleHi: string;
  titlePb: string;
  titleEn: string;
}

export const NITNEM_CANONICAL_CHAPTERS: CanonicalNitnemChapter[] = (() => {
  const sectionOrderCounts = new Map<NitnemSectionScopeId, number>();
  let nonVandanaGlobalOrder = 0;
  return NITNEM_SECTION_STUBS.map((sec) => {
    const scope = getScopeFromCategoryId(sec.majorCategoryId);
    const nextSecOrder = (sectionOrderCounts.get(scope) || 0) + 1;
    sectionOrderCounts.set(scope, nextSecOrder);
    const globalOrder = scope === 'vandana' ? 0 : ++nonVandanaGlobalOrder;
    const categoryTitleHi =
      typeof sec.majorCategoryTitle === 'string'
        ? sec.majorCategoryTitle
        : sec.majorCategoryTitle?.hi || getCategoryMetaForScope(scope).title.hi;
    return {
      globalOrder,
      sectionOrder: nextSecOrder,
      scope,
      categoryId: sec.majorCategoryId || getCategoryMetaForScope(scope).categoryId,
      categoryTitleHi,
      subId: sec.id,
      sectionId: sec.id,
      titleHi: sec.title.hi,
      titlePb: sec.title.pb || sec.title.hi,
      titleEn: sec.title.en || sec.title.hi,
    };
  });
})();

const CANONICAL_BY_SUB_OR_SEC_ID = new Map<string, CanonicalNitnemChapter>();
for (const ch of NITNEM_CANONICAL_CHAPTERS) {
  CANONICAL_BY_SUB_OR_SEC_ID.set(ch.sectionId.toLowerCase(), ch);
  CANONICAL_BY_SUB_OR_SEC_ID.set(ch.subId.toLowerCase(), ch);
}

export function getNitnemCompositeKey(scope: NitnemSectionScopeId, chapterTitle: string): string {
  return `${scope}::${(chapterTitle || '').trim()}`;
}

export function normalizeNitnemTitleFuzzy(title: string, stripParens = false): string {
  let s = toAsciiDigits(String(title || '').trim())
    .replace(/^[#•*\-–—\s]*/, '')
    .replace(/^(?:अध्याय|पाठ|खंड|खण्ड|भाग|chapter|ch|section)?\s*#?\s*\d+\s*[.):।\-–—]*\s*/i, '')
    .toLowerCase();

  if (stripParens) {
    s = s.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ');
  }

  s = s
    .replace(/[।॥.,/|_()[\]{}'"`~!?]+/g, ' ')
    .replace(/\s*[-–—:]\s*/g, ' ')
    .replace(/आरम्भ/g, 'आरंभ')
    .replace(/मंगलाचरन/g, 'मंगलाचरण')
    .replace(/गुदरी|गुदडी|गुदड़ी/g, 'गुदड़ी')
    .replace(/छंद/g, 'छन्द')
    .replace(/गौरी/g, 'गौड़ी')
    .replace(/स्त्रोत|स्तौत्र|स्त्रोत्र|सतोत्र/g, 'स्तोत्र')
    .replace(/मध्याहन|मध्यान्ह|मध्याह्ण|मध्याह्न/g, 'मध्याह्न')
    .replace(/सुमिरण/g, 'सुमिरन')
    .replace(/साखियाँ|साखियां|साखिया|साखीया|साखियो/g, 'साखी')
    .replace(/बृहत|बृहत्त|वृहत|वृहत्त|वृहद|बृहद|बृहत्|वृहत्/g, 'वृहत्त')
    .replace(/(?:असाड़|आषाढ़|असाढ|अषाढ़|असाड|आसाढ़)\s*(?:ते|से|ता|to)\s*(?:जेठ|ज्येष्ठ|जेट)/g, 'असाड़ से जेठ')
    .replace(/वंदना|बंदना/g, 'वंदना')
    .replace(/दयासागर/g, 'दया सागर')
    .replace(/पूनम/g, 'पूनो')
    .replace(/शबद/g, 'शब्द')
    .replace(/बेनती/g, 'विनती')
    .replace(/चालीसा\s*पाठ/g, 'चालीसा')
    .replace(/\s+/g, ' ')
    .trim();

  if (stripParens) {
    s = s
      .replace(/^(?:अथ\s+श्री\s+|अथ\s+|श्री\s+|सतगुरु\s+कबीर\s+)/i, '')
      .replace(/\s+पाठ$/i, '')
      .trim();
  }

  return s;
}

export function normalizeNitnemTitleLoose(title: string): string {
  return normalizeNitnemTitleFuzzy(title, false);
}

export function parseNitnemScopeFromToken(token?: string): NitnemSectionScopeId | null {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim().toLowerCase();
  if (!trimmed) return null;
  const compositePrefix = trimmed.includes('::') ? trimmed.split('::')[0] : '';
  const candidate = compositePrefix || trimmed;

  if (candidate === 'vandana' || candidate === '1_vani_0_1' || candidate.startsWith('vandana-') || candidate.startsWith('vandana_')) {
    return 'vandana';
  }
  if (candidate === 'prabhat' || candidate === 'prabhat-path' || candidate.startsWith('prabhat-') || candidate.startsWith('prabhat_')) {
    return 'prabhat';
  }
  if (candidate === 'sandhya' || candidate === 'sandhya-path' || candidate.startsWith('sandhya-') || candidate.startsWith('sandhya_')) {
    return 'sandhya';
  }
  if (candidate === 'gayatri' || candidate.startsWith('gayatri-') || candidate.startsWith('gayatri_')) {
    return 'gayatri';
  }
  if (candidate === 'poonam' || candidate === 'poonam-mahatmya' || candidate.startsWith('poonam-') || candidate.startsWith('poonam_')) {
    return 'poonam';
  }
  if (candidate === 'chalisa' || candidate.startsWith('chalisa-') || candidate.startsWith('chalisa_')) {
    return 'chalisa';
  }
  if (candidate === 'barahmasi' || candidate.startsWith('barahmasi-') || candidate.startsWith('barahmasi_')) {
    return 'barahmasi';
  }
  if (candidate === 'teesa' || candidate === 'teesa-yantra' || candidate.startsWith('teesa-') || candidate.startsWith('teesa_')) {
    return 'teesa';
  }
  return null;
}

const SANDHYA_EXCLUSIVE_KEYWORDS = [
  'संध्या सुमिरन आरती',
  'गौड़ी',
  'गौरी',
  'सुमिरन संध्या',
  'ज्ञान स्तोत्र',
  'ज्ञान स्त्रोत',
  'विज्ञान स्त्रोत',
  'विज्ञान स्तोत्र',
  'दया सागर',
  'दयासागर',
  'अधिक महिमा',
  'चेतावनी साखी',
  'सत का शब्द',
  'अष्टक',
  'त्रिभंगी',
  'अर्जीनामा - 2',
  'अर्जीनामा 2',
  'मूल संध्या',
];

function detectUnambiguousTitleScope(titleHi: string): NitnemSectionScopeId | null {
  const tAscii = toAsciiDigits(titleHi || '').trim().toLowerCase();
  if (!tAscii) return null;

  if (tAscii.includes('बंदीछोड़') || tAscii.includes('bandichhod')) {
    return 'vandana';
  }
  // Check section-exclusive subjects BEFORE Prabhat (note: "प्रभात गायत्री" is Gayatri!)
  if (tAscii.includes('गायत्री') || tAscii.includes('gayatri') || tAscii.includes('महानिशा') || tAscii.includes('मध्याह्न') || tAscii.includes('मध्याहन')) {
    return 'gayatri';
  }
  if (tAscii.includes('चालीसा') || tAscii.includes('chalisa')) {
    return 'chalisa';
  }
  if (tAscii.includes('बारहमासी') || tAscii.includes('बारहमास') || tAscii.includes('barahmasi') || tAscii.includes('असाड़') || tAscii.includes('आषाढ़')) {
    return 'barahmasi';
  }
  if (tAscii.includes('तीसा') || tAscii.includes('यंत्र') || tAscii.includes('teesa') || tAscii.includes('yantra')) {
    return 'teesa';
  }
  if (
    tAscii.includes('पूनो') ||
    tAscii.includes('पूनम') ||
    tAscii.includes('पूर्णमासी') ||
    tAscii.includes('बरसाइत') ||
    tAscii.includes('कहरा') ||
    tAscii.includes('लघु') ||
    tAscii.includes('वृहत्त') ||
    tAscii.includes('बृहत') ||
    tAscii.includes('वृहद') ||
    (tAscii.includes('मंगल') && !tAscii.includes('मंगलाचरण'))
  ) {
    return 'poonam';
  }
  if (SANDHYA_EXCLUSIVE_KEYWORDS.some((kw) => tAscii.includes(kw.toLowerCase()))) {
    return 'sandhya';
  }
  if (tAscii.includes('गुरु महिमा') || tAscii.includes('गुरु शतक') || tAscii.includes('प्रातः सुमिरन')) {
    return 'prabhat';
  }
  return null;
}

export function inferNitnemScopeForEntry(
  entry: {
    id?: unknown;
    sectionId?: unknown;
    sectionScope?: unknown;
    majorCategoryId?: unknown;
    compositeKey?: unknown;
    title?: unknown;
    order?: unknown;
    chapterNumber?: unknown;
  },
  seenPrabhatTitles?: Set<string>,
  explicitSandhyaTitles?: Set<string>
): NitnemSectionScopeId {
  let rawTitle = '';
  if (typeof entry.title === 'string') {
    rawTitle = entry.title;
  } else if (entry.title && typeof entry.title === 'object') {
    const tObj = entry.title as Record<string, unknown>;
    rawTitle = String(tObj.hi ?? tObj.hindi ?? tObj.pb ?? tObj.en ?? '');
  }
  const t = rawTitle.trim();
  const fuzzyFull = normalizeNitnemTitleFuzzy(t, false);

  // 0) Exact canonical stub/sub ID lookup overrides everything
  const idStr = typeof entry.id === 'string' ? entry.id.trim().toLowerCase() : '';
  const secIdStr = typeof entry.sectionId === 'string' ? entry.sectionId.trim().toLowerCase() : '';
  const canonicalById =
    (secIdStr && CANONICAL_BY_SUB_OR_SEC_ID.get(secIdStr)) ||
    (idStr && CANONICAL_BY_SUB_OR_SEC_ID.get(idStr));
  if (canonicalById) {
    return canonicalById.scope;
  }

  // 1) Explicit non-Prabhat scope from compositeKey / sectionId / sectionScope / majorCategoryId / id
  const explicitTokenScope =
    parseNitnemScopeFromToken(typeof entry.compositeKey === 'string' ? entry.compositeKey : undefined) ||
    parseNitnemScopeFromToken(typeof entry.sectionId === 'string' ? entry.sectionId : undefined) ||
    parseNitnemScopeFromToken(typeof entry.sectionScope === 'string' ? entry.sectionScope : undefined) ||
    parseNitnemScopeFromToken(typeof entry.majorCategoryId === 'string' ? entry.majorCategoryId : undefined) ||
    parseNitnemScopeFromToken(idStr);

  // If title is UNAMBIGUOUSLY non-Prabhat (e.g. गायत्री, चालीसा, बारहमासी, तीसा, पूनो, गौड़ी, अष्टक...),
  // never allow a stale default 'prabhat' tag to misfile it into Prabhat!
  const unambiguousScope = detectUnambiguousTitleScope(t);
  if (unambiguousScope && (!explicitTokenScope || explicitTokenScope === 'prabhat')) {
    return unambiguousScope;
  }

  if (explicitTokenScope && explicitTokenScope !== 'prabhat') {
    return explicitTokenScope;
  }

  const hasStrictPrabhatId =
    idStr.startsWith('prabhat-') ||
    idStr.startsWith('prabhat_') ||
    secIdStr.startsWith('prabhat-') ||
    secIdStr.startsWith('prabhat_');

  const rawOrder = Number(entry.order ?? entry.chapterNumber);
  const hasExplicitOrder = Number.isFinite(rawOrder) && rawOrder > 0 && rawOrder < 1000;

  if (!hasStrictPrabhatId) {
    // Only route a 2nd 'prabhat' shared title to 'sandhya' when no explicit 'sandhya' entry already claims that title
    const sandhyaAlreadyClaimed = Boolean(explicitSandhyaTitles && fuzzyFull && explicitSandhyaTitles.has(fuzzyFull));
    if (!sandhyaAlreadyClaimed && seenPrabhatTitles && fuzzyFull && seenPrabhatTitles.has(fuzzyFull)) {
      return 'sandhya';
    }
    if (explicitTokenScope === 'prabhat' && hasExplicitOrder) {
      if (rawOrder >= 52 && rawOrder <= 56 && t.includes('गायत्री')) return 'gayatri';
      if (rawOrder >= 57 && rawOrder <= 63 && fuzzyFull === 'वंदना') return 'poonam';
      if (rawOrder >= 64 && rawOrder <= 65 && fuzzyFull === 'वंदना') return 'chalisa';
    }
  }

  if (explicitTokenScope === 'prabhat') {
    return 'prabhat';
  }

  if (hasExplicitOrder && !explicitTokenScope) {
    const canonByOrder = NITNEM_CANONICAL_CHAPTERS.find((c) => c.globalOrder === rawOrder);
    if (canonByOrder && (fuzzyFull === 'वंदना' || normalizeNitnemTitleFuzzy(canonByOrder.titleHi, true) === normalizeNitnemTitleFuzzy(t, true))) {
      return canonByOrder.scope;
    }
  }

  return 'prabhat';
}

export function matchNitnemChapterStub(
  entry: {
    id?: string;
    sectionId?: string;
    compositeKey?: string;
    title?: string;
    order?: number;
  },
  forcedScope?: NitnemSectionScopeId
): { canonical: CanonicalNitnemChapter; score: number } | null {
  const scope = forcedScope || inferNitnemScopeForEntry(entry);
  const titleStr = (entry.title || '').trim();
  const idLower = (entry.id || '').trim().toLowerCase();
  const secIdLower = (entry.sectionId || '').trim().toLowerCase();

  // Tier 1: Exact subId or canonical stub sectionId
  const exactCanon =
    (idLower && CANONICAL_BY_SUB_OR_SEC_ID.get(idLower)) ||
    (secIdLower && CANONICAL_BY_SUB_OR_SEC_ID.get(secIdLower));
  if (exactCanon && (!forcedScope || exactCanon.scope === scope)) {
    return { canonical: exactCanon, score: 100 };
  }

  const scopedChapters = NITNEM_CANONICAL_CHAPTERS.filter((c) => c.scope === scope);
  if (scopedChapters.length === 0) return null;

  const entryFuzzyFull = normalizeNitnemTitleFuzzy(titleStr, false);
  const entryFuzzyCore = normalizeNitnemTitleFuzzy(titleStr, true);

  // Tier 2: Exact fuzzy full title within scope
  if (entryFuzzyFull) {
    const exactTitleMatch = scopedChapters.find(
      (c) =>
        normalizeNitnemTitleFuzzy(c.titleHi, false) === entryFuzzyFull ||
        normalizeNitnemTitleFuzzy(c.titlePb, false) === entryFuzzyFull ||
        normalizeNitnemTitleFuzzy(c.titleEn, false) === entryFuzzyFull
    );
    if (exactTitleMatch) return { canonical: exactTitleMatch, score: 95 };
  }

  // Tier 3: Parentheses / prefix / suffix stripped core fuzzy match within scope
  if (entryFuzzyCore) {
    const coreMatch = scopedChapters.find(
      (c) =>
        normalizeNitnemTitleFuzzy(c.titleHi, true) === entryFuzzyCore ||
        normalizeNitnemTitleFuzzy(c.titlePb, true) === entryFuzzyCore ||
        normalizeNitnemTitleFuzzy(c.titleEn, true) === entryFuzzyCore
    );
    if (coreMatch) return { canonical: coreMatch, score: 88 };
  }

  // Single-chapter sections (barahmasi, teesa)
  if (scopedChapters.length === 1) {
    return { canonical: scopedChapters[0], score: 80 };
  }

  // Tier 4: Global order (1..67) or section order matching within scope
  if (typeof entry.order === 'number' && Number.isFinite(entry.order) && entry.order > 0) {
    const globalMatch = scopedChapters.find((c) => c.globalOrder === entry.order);
    if (globalMatch) return { canonical: globalMatch, score: 75 };
  }

  // Tier 5: High-confidence word token overlap within same scope
  if (entryFuzzyCore) {
    const entryWords = entryFuzzyCore.split(' ').filter((w) => w.length >= 2);
    if (entryWords.length > 0) {
      let best: { canonical: CanonicalNitnemChapter; score: number } | null = null;
      const entryDigits = entryFuzzyFull.match(/\d+/g)?.join(',') || '';
      for (const cand of scopedChapters) {
        const candFull = normalizeNitnemTitleFuzzy(cand.titleHi, false);
        const candCore = normalizeNitnemTitleFuzzy(cand.titleHi, true);
        const candDigits = candFull.match(/\d+/g)?.join(',') || '';
        // Never cross-match numbered siblings like आरती - १ vs आरती - २
        if ((entryDigits || candDigits) && entryDigits !== candDigits) continue;
        // Guard against लघु vs वृहत्त collision
        if (
          (entryFuzzyCore.includes('लघु') && candCore.includes('वृहत्त')) ||
          (entryFuzzyCore.includes('वृहत्त') && candCore.includes('लघु'))
        ) {
          continue;
        }
        const candWords = candCore.split(' ').filter((w) => w.length >= 2);
        const overlap = entryWords.filter((w) => candWords.includes(w)).length;
        const ratio = overlap / Math.max(entryWords.length, candWords.length, 1);
        if (ratio >= 0.65 && (!best || ratio * 70 > best.score)) {
          best = { canonical: cand, score: Math.round(ratio * 70) };
        }
      }
      if (best) return best;
    }
  }

  return null;
}

export function deduplicateNitnemEasyItems<
  T extends {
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
>(items: T[]): { cleaned: T[]; removedCount: number } {
  if (!Array.isArray(items) || items.length === 0) {
    return { cleaned: [], removedCount: 0 };
  }

  const seenPrabhatTitles = new Set<string>();
  const explicitSandhyaTitles = new Set<string>();
  for (const rawItem of items) {
    const tokenScope =
      parseNitnemScopeFromToken(rawItem.compositeKey) ||
      parseNitnemScopeFromToken(rawItem.sectionId) ||
      parseNitnemScopeFromToken(rawItem.id);
    if (tokenScope === 'sandhya') {
      const f = normalizeNitnemTitleFuzzy(stripSmartPasteTags(rawItem.title || ''), false);
      if (f) explicitSandhyaTitles.add(f);
    }
  }
  const seenKeyMap = new Map<string, { item: T; sortOrder: number; quality: number }>();
  let customIdx = 0;

  const scoreQuality = (it: T, matched: CanonicalNitnemChapter | null): number => {
    let q = (it.lines?.length || 0) * 10;
    if (it.bhavarth?.trim()) q += 6;
    if (it.englishTranslation?.trim()) q += 6;
    if (matched && it.id === matched.sectionId) q += 4;
    if (typeof it.order === 'number' && Number.isFinite(it.order)) q += 1;
    return q;
  };

  for (const rawItem of items) {
    const cleanTitle = stripSmartPasteTags(rawItem.title || '').trim();
    const scope = inferNitnemScopeForEntry(
      {
        id: rawItem.id,
        sectionId: rawItem.sectionId,
        compositeKey: rawItem.compositeKey,
        title: cleanTitle,
        order: rawItem.order,
        majorCategoryId:
          rawItem.extra && typeof rawItem.extra.majorCategoryId === 'string'
            ? rawItem.extra.majorCategoryId
            : undefined,
      },
      seenPrabhatTitles,
      explicitSandhyaTitles
    );

    if (scope === 'prabhat') {
      const f = normalizeNitnemTitleFuzzy(cleanTitle, false);
      if (f) seenPrabhatTitles.add(f);
    }

    const match = matchNitnemChapterStub(
      {
        id: rawItem.id,
        sectionId: rawItem.sectionId,
        compositeKey: rawItem.compositeKey,
        title: cleanTitle,
        order: rawItem.order,
      },
      scope
    );

    const canonical = match?.canonical || null;
    const dedupeKey = canonical
      ? `canon:${canonical.sectionId}`
      : `custom:${scope}::${normalizeNitnemTitleFuzzy(cleanTitle, false) || cleanTitle}`;

    const normalizedItem: T = {
      ...rawItem,
      id: canonical ? canonical.sectionId : rawItem.id,
      order: canonical ? canonical.globalOrder : rawItem.order,
      sectionId: scope,
      compositeKey: getNitnemCompositeKey(scope, cleanTitle || canonical?.titleHi || ''),
      title: cleanTitle || canonical?.titleHi || rawItem.title,
    };

    const quality = scoreQuality(normalizedItem, canonical);
    const sortOrder = canonical
      ? canonical.globalOrder
      : typeof normalizedItem.order === 'number'
      ? normalizedItem.order
      : 1000 + ++customIdx;

    const existing = seenKeyMap.get(dedupeKey);
    if (!existing) {
      seenKeyMap.set(dedupeKey, { item: normalizedItem, sortOrder, quality });
    } else if (quality >= existing.quality) {
      // Keep the richer entry (or merge bhavarth/english if missing in newer one)
      const mergedItem: T = {
        ...normalizedItem,
        bhavarth: normalizedItem.bhavarth || existing.item.bhavarth,
        englishTranslation: normalizedItem.englishTranslation || existing.item.englishTranslation,
      };
      seenKeyMap.set(dedupeKey, {
        item: mergedItem,
        sortOrder: existing.sortOrder,
        quality: Math.max(quality, existing.quality),
      });
    }
  }

  const cleaned = Array.from(seenKeyMap.values())
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((entry) => entry.item);

  return {
    cleaned,
    removedCount: Math.max(0, items.length - cleaned.length),
  };
}

export function migrateNitnemSlotRawJson(rawJson: string): { rawJson: string; migrated: boolean } {
  if (!rawJson || !rawJson.trim()) return { rawJson, migrated: false };
  try {
    const parsed = JSON.parse(rawJson);
    let containerType: 'array' | 'chapters' | 'sections' | 'items' | null = null;
    let list: unknown[] | null = null;

    if (Array.isArray(parsed)) {
      containerType = 'array';
      list = parsed;
    } else if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.chapters)) {
        containerType = 'chapters';
        list = obj.chapters;
      } else if (Array.isArray(obj.sections)) {
        containerType = 'sections';
        list = obj.sections;
      } else if (Array.isArray(obj.items)) {
        containerType = 'items';
        list = obj.items;
      }
    }

    if (!list || !containerType) {
      return { rawJson, migrated: false };
    }

    let changed = false;
    const cleanedList = list.filter((entry) => {
      if (isDummySlot1Item(entry)) {
        changed = true;
        return false;
      }
      return true;
    });

    const seenPrabhatTitles = new Set<string>();
    const explicitSandhyaTitles = new Set<string>();
    cleanedList.forEach((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
      const obj = entry as Record<string, unknown>;
      const tok =
        parseNitnemScopeFromToken(typeof obj.compositeKey === 'string' ? obj.compositeKey : undefined) ||
        parseNitnemScopeFromToken(typeof obj.sectionId === 'string' ? obj.sectionId : undefined) ||
        parseNitnemScopeFromToken(typeof obj.id === 'string' ? obj.id : undefined);
      if (tok === 'sandhya') {
        const rawT = typeof obj.title === 'string' ? obj.title : String((obj.title as Record<string, unknown> | undefined)?.hi ?? '');
        const f = normalizeNitnemTitleFuzzy(rawT, false);
        if (f) explicitSandhyaTitles.add(f);
      }
    });

    const migratedList = cleanedList.map((entry, idx) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return entry;
      const obj = entry as Record<string, unknown>;
      let titleHi = '';
      if (typeof obj.title === 'string') {
        titleHi = obj.title.trim();
      } else if (obj.title && typeof obj.title === 'object') {
        const tObj = obj.title as Record<string, unknown>;
        titleHi = String(tObj.hi ?? tObj.hindi ?? tObj.pb ?? tObj.en ?? '').trim();
      }
      if (!titleHi) {
        titleHi = `खंड ${idx + 1}`;
      }

      const scope = inferNitnemScopeForEntry(obj, seenPrabhatTitles, explicitSandhyaTitles);
      if (scope === 'prabhat') {
        seenPrabhatTitles.add(normalizeNitnemTitleFuzzy(titleHi, false));
      }

      const compositeKey = getNitnemCompositeKey(scope, titleHi);
      if (obj.sectionId !== scope || obj.compositeKey !== compositeKey) {
        changed = true;
        return {
          ...obj,
          sectionId: scope,
          compositeKey,
        };
      }
      return obj;
    });

    if (!changed) {
      return { rawJson, migrated: false };
    }

    const nextRoot =
      containerType === 'array'
        ? migratedList
        : { ...(parsed as Record<string, unknown>), [containerType]: migratedList };

    return {
      rawJson: JSON.stringify(nextRoot, null, 2),
      migrated: true,
    };
  } catch {
    return { rawJson, migrated: false };
  }
}

const STORAGE_KEY_PREFIX = 'sahebworld_admin_slot_';
const IDB_NAME = 'sahebworld_admin_injector_db';
const IDB_STORE = 'granth_slots';

export type AdminSlotCategoryId = SlotCategoryKey | 'sggs-chapters';

export interface AdminSlotCategoryMeta {
  id: AdminSlotCategoryId;
  shortTitle: LocalizedText;
  title: LocalizedText;
}

export const ADMIN_SLOT_CATEGORIES: AdminSlotCategoryMeta[] = [
  {
    id: 'library',
    shortTitle: {
      hi: 'ग्रंथालय व पाठ',
      pb: 'ਗ੍ਰੰਥਾਵਲੀ ਤੇ ਪਾਠ',
      en: 'Library & Recitations',
    },
    title: {
      hi: '१. ग्रंथालय व पाठ',
      pb: '੧. ਗ੍ਰੰਥਾਵਲੀ ਤੇ ਪਾਠ',
      en: '1. Library & Recitations',
    },
  },
  {
    id: 'sadhana',
    shortTitle: {
      hi: 'साधना व धुन',
      pb: 'ਸਾਧਨਾ ਤੇ ਧੁਨ',
      en: 'Sadhana & Dhun',
    },
    title: {
      hi: '२. साधना व धुन',
      pb: '੨. ਸਾਧਨਾ ਤੇ ਧੁਨ',
      en: '2. Sadhana & Dhun',
    },
  },
  {
    id: 'knowledge',
    shortTitle: {
      hi: 'ज्ञान व जीवन चरित्र',
      pb: 'ਗਿਆਨ ਤੇ ਜੀਵਨ ਚਰਿੱਤਰ',
      en: 'Knowledge & Life Journey',
    },
    title: {
      hi: '३. ज्ञान व जीवन चरित्र',
      pb: '੩. ਗਿਆਨ ਤੇ ਜੀਵਨ ਚਰਿੱਤਰ',
      en: '3. Knowledge & Life Journey',
    },
  },
  {
    id: 'explore',
    shortTitle: {
      hi: 'अन्वेषण व जंत्री',
      pb: 'ਖੋਜ ਤੇ ਜੰਤਰੀ',
      en: 'Explore & Calendar',
    },
    title: {
      hi: '४. अन्वेषण व जंत्री',
      pb: '੪. ਖੋਜ ਤੇ ਜੰਤਰੀ',
      en: '4. Explore & Calendar',
    },
  },
  {
    id: 'policies',
    shortTitle: {
      hi: 'मार्गदर्शिका व नीतियाँ',
      pb: 'ਮਾਰਗਦਰਸ਼ਿਕਾ ਤੇ ਨੀਤੀਆਂ',
      en: 'Guides & Policies',
    },
    title: {
      hi: '५. मार्गदर्शिका व नीतियाँ',
      pb: '੫. ਮਾਰਗਦਰਸ਼ਿਕਾ ਤੇ ਨੀਤੀਆਂ',
      en: '5. Guides & Policies',
    },
  },
  {
    id: 'studio',
    shortTitle: {
      hi: 'स्टूडियो व संकल्प',
      pb: 'ਸਟੂਡੀਓ ਤੇ ਸੰਕਲਪ',
      en: 'Studios & Sankalp',
    },
    title: {
      hi: '६. स्टूडियो व संकल्प',
      pb: '੬. ਸਟੂਡੀਓ ਤੇ ਸੰਕਲਪ',
      en: '6. Studios & Sankalp',
    },
  },
];

export type AdminGranthSlotId =
  | 'slot-mool-siddhant'
  | 'slot-1-nitnem'
  | 'slot-2-sakhi'
  | 'slot-3-bijak'
  | 'slot-4-granthavali'
  | 'slot-5-kabir-sagar'
  | 'slot-6-ulatbaasi'
  | 'slot-7-shabdawali'
  | 'slot-8-sggs'
  | SggsSectionSlotId
  | 'slot-9-kar-nainon'
  | 'slot-10-santo-shabdai'
  | 'slot-11-satyanaam-sutra'
  | 'slot-12-master-granth'
  | 'slot-13-daily-sakhi'
  | 'slot-14-divine-darshan'
  | 'slot-15-akhand-path'
  | 'slot-16-aarti-sanctuary'
  | 'slot-17-aatma-bhushan'
  | 'slot-18-hukamnama'
  | 'slot-19-das-sutra'
  | 'slot-20-dainik-chintan'
  | 'slot-21-damakheda-index'
  | 'slot-22-bhajan-repository'
  | 'slot-23-dhun'
  | 'slot-24-mantra-tracker'
  | 'slot-25-meditation-timer'
  | 'slot-26-spiritual-discipline'
  | 'slot-27-growth-dashboard'
  | 'slot-28-sadhana-goals'
  | 'slot-29-divine-guidance'
  | 'slot-30-community-board'
  | 'slot-31-audio-library'
  | 'slot-32-satsang-video'
  | 'slot-33-swadhyay'
  | 'slot-34-ulatvasi-quiz'
  | 'slot-35-doha-memory'
  | 'slot-36-chetavani-saarang'
  | 'slot-37-shabd-kosha'
  | 'slot-38-life-journey'
  | 'slot-39-sacred-leelas'
  | 'slot-40-acharya-parampara'
  | 'slot-41-discourse-engine'
  | 'slot-42-prashnottari'
  | 'slot-43-jantri'
  | 'slot-44-sacred-ashrams'
  | 'slot-45-universe-map'
  | 'slot-46-deep-search'
  | 'slot-47-diary'
  | 'slot-48-vani-card-maker'
  | 'slot-49-auto-correct'
  | 'slot-50-health-diagnostic'
  | 'slot-51-user-guide'
  | 'slot-52-about-us'
  | 'slot-53-disclaimer'
  | 'slot-54-privacy-policy'
  | 'slot-55-nature-wallpaper'
  | 'slot-56-satvik-sankalp'
  | 'slot-57-kabir-gyan-quiz'
  | 'slot-58-rehatnama'
  | 'slot-58-vansh-bayalis'
  | 'slot-59-satyanaam-panacea'
  | 'slot-60-teerth-darshan';

export interface AdminGranthSlotDefinition {
  id: AdminGranthSlotId;
  slotNumber: number;
  category: AdminSlotCategoryId;
  label: string;
  title: LocalizedText;
  targetSlug: string;
  targetViews: AppView[];
  nativeReaderHandled?: boolean;
  templateType?: TemplateType;
  studyMode?: 'dialogue' | 'swadhyay_5step' | 'swadhyay_11step' | 'no_paste';
  description: LocalizedText;
  sampleJson?: string;
}

const RAW_ADMIN_GRANTH_SLOTS: AdminGranthSlotDefinition[] = [
  // =========================================================================
  // CATEGORY 1: ग्रंथालय व पाठ (22 Slots)
  // =========================================================================
  {
    id: 'slot-1-nitnem',
    slotNumber: 1,
    category: 'library',
    label: '#1: नितनेम गुटका साहेब (नित्य पाठ)',
    title: {
      hi: '#1: नितनेम गुटका साहेब (नित्य पाठ)',
      pb: '#1: ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ (ਨਿਤ ਪਾਠ)',
      en: '#1: Nitnem Gutka Saheb (Daily Prayers)',
    },
    targetSlug: 'nitnem-gutka',
    targetViews: ['nitnem-gutka'],
    nativeReaderHandled: true,
    description: {
      hi: 'प्रभात पाठ, संध्या पाठ, गायत्री, पूनो महात्म्य, चालीसा, बारहमासी एवं तीसा यंत्र के ७ खण्ड',
      pb: 'ਪ੍ਰਭਾਤ, ਸੰਧਿਆ, ਗਾਇਤਰੀ, ਪੂਨੋ ਮਹਾਤਮਯ, ਚਾਲੀਸਾ, ਬਾਰਹਮਾਸੀ ਤੇ ਤੀਸਾ ਯੰਤਰ',
      en: '7 Nitnem Gutka Saheb recitation sections & 3D Pothi verses',
    },
  },
  {
    id: 'slot-2-sakhi',
    slotNumber: 2,
    category: 'library',
    label: '#2: सतगुरु कबीर साखी संग्रह ग्रन्थ',
    title: {
      hi: '#2: सतगुरु कबीर साखी संग्रह ग्रन्थ',
      pb: '#2: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਖੀ ਸੰਗ੍ਰਹਿ ਗ੍ਰੰਥ',
      en: '#2: Satguru Kabir Sakhi Sangrah',
    },
    targetSlug: 'sakhi-sangrah',
    targetViews: ['daily', 'swadhyay', 'akhand-path'],
    nativeReaderHandled: true,
    description: {
      hi: '१. गुरुदेव को अंग से ६०. अबिहड़ को अंग तक — ५-चरणीय पावन व्याख्या (शब्दार्थ, भावार्थ, दैनिक चिंतन, आचरण एवं समर्पण प्रार्थना) सहित',
      pb: '੧. ਗੁਰਦੇਵ ਕੋ ਅੰਗ ਤੋਂ ੬੦. ਅਬਿਹੜ ਕੋ ਅੰਗ ਤੱਕ — ੫-ਚਰਣੀ ਪਾਵਨ ਵਿਆਖਿਆ ਸਹਿਤ',
      en: 'Traditional Angas (Gurudev Ko Ang to Abihad Ko Ang) with 5-stage commentary',
    },
  },
  {
    id: 'slot-3-bijak',
    slotNumber: 3,
    category: 'library',
    label: '#3: सतगुरु कबीर बीजक ग्रन्थ',
    title: {
      hi: '#3: सतगुरु कबीर बीजक ग्रन्थ',
      pb: '#3: ਸਤਗੁਰੂ ਕਬੀਰ ਬੀਜਕ ਗ੍ਰੰਥ',
      en: '#3: Satguru Kabir Bijak Granth',
    },
    targetSlug: 'bijak',
    targetViews: ['grantha'],
    nativeReaderHandled: true,
    description: {
      hi: '११ मुख्य अंग (#1 रमैनी से #11 साखी तक) — बीजक महिमा सुरक्षित रखते हुए ५-चरणीय पावन व्याख्या',
      pb: '੧੧ ਮੁੱਖ ਅੰਗ (#1 ਰਮੈਣੀ ਤੋਂ #11 ਸਾਖੀ ਤੱਕ) — ਬੀਜਕ ਮਹਿਮਾ ਸੁਰੱਖਿਅਤ ਰੱਖਦੇ ਹੋਏ ੫-ਚਰਣੀ ਵਿਆਖਿਆ',
      en: '11 canonical sections (#1 Ramaini to #11 Sakhi) with 5-stage commentary preserving Bijak Mahima',
    },
  },
  {
    id: 'slot-4-granthavali',
    slotNumber: 4,
    category: 'library',
    label: '#4: सतगुरु कबीर ग्रंथावली',
    title: {
      hi: '#4: सतगुरु कबीर ग्रंथावली',
      pb: '#4: ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ',
      en: '#4: Satguru Kabir Granthavali',
    },
    targetSlug: 'granthavali',
    targetViews: ['grantha'],
    nativeReaderHandled: true,
    description: {
      hi: 'सतगुरु कबीर ग्रंथावली की साखियाँ, पद एवं रमैनी अध्याय',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਦੀਆਂ ਸਾਖੀਆਂ, ਪਦ ਤੇ ਰਮੈਣੀ',
      en: 'Satguru Kabir Granthavali couplets, padas & chapters',
    },
  },
  {
    id: 'slot-5-kabir-sagar',
    slotNumber: 5,
    category: 'library',
    label: '#5: सतगुरु कबीर सागर संग्रह',
    title: {
      hi: '#5: सतगुरु कबीर सागर संग्रह',
      pb: '#5: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਗਰ ਸੰਗ੍ਰਹਿ',
      en: '#5: Satguru Kabir Sagar Sangrah',
    },
    targetSlug: 'kabir-sagar',
    targetViews: ['grantha'],
    nativeReaderHandled: true,
    description: {
      hi: 'सतगुरु कबीर साहेब व धनी धर्मदास साहेब के दिव्य सत्संग संवाद एवं जीवन सूत्र',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੇ ਦਿਵਯ ਸਤਿਸੰਗ ਸੰਵਾਦ',
      en: 'Sacred Satsang Samvad dialogues between Satguru Kabir Saheb and Dhani Dharmadas Saheb',
    },
  },
  {
    id: 'slot-6-ulatbaasi',
    slotNumber: 6,
    category: 'library',
    label: '#6: सतगुरु कबीर उलटबांसी',
    title: {
      hi: '#6: सतगुरु कबीर उलटबांसी',
      pb: '#6: ਸਤਗੁਰੂ ਕਬੀਰ ਉਲਟਬਾਂਸੀ',
      en: '#6: Satguru Kabir Ulatbaasi',
    },
    targetSlug: 'ulatbaasi',
    targetViews: ['ulatvasi-library'],
    description: {
      hi: 'गूढ़ प्रतीक विद्या व यौगिक पहेलियों का भाष्य संग्रह',
      pb: 'ਗੂੜ੍ਹ ਪ੍ਰਤੀਕ ਵਿੱਦਿਆ ਅਤੇ ਰਹੱਸਮਈ ਪਦ',
      en: 'Mystic paradox verses and esoteric spiritual meanings',
    },
  },
  {
    id: 'slot-7-shabdawali',
    slotNumber: 7,
    category: 'library',
    label: '#7: सतगुरु कबीर शब्दावली ग्रंथ',
    title: {
      hi: '#7: सतगुरु कबीर शब्दावली ग्रंथ',
      pb: '#7: ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ ਗ੍ਰੰਥ',
      en: '#7: Satguru Kabir Shabdawali Granth',
    },
    targetSlug: 'shabdawali',
    targetViews: ['grantha'],
    nativeReaderHandled: true,
    description: {
      hi: 'शास्त्रीय रागों में निबद्ध पावन भजन व शब्द',
      pb: 'ਸ਼ਾਸਤਰੀ ਰਾਗਾਂ ਵਿੱਚ ਪਾਵਨ ਸ਼ਬਦ ਤੇ ਭਜਨ',
      en: 'Devotional hymns & ragas of Satguru Kabir Saheb',
    },
  },
  {
    id: 'slot-8-sggs',
    slotNumber: 8,
    category: 'library',
    label: '#8: श्री गुरु ग्रंथ साहिब एवं सतगुरु कबीर साहेब वाणी',
    title: {
      hi: '#8: श्री गुरु ग्रंथ साहिब एवं सतगुरु कबीर साहेब वाणी',
      pb: '#8: ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਬਾਣੀ',
      en: '#8: Sri Guru Granth Sahib & Satguru Kabir Saheb Bani',
    },
    targetSlug: 'sggs-kabir-bani',
    targetViews: ['sggs-kabir-bani'],
    nativeReaderHandled: true,
    description: {
      hi: '१७ रागों के शबद एवं भगत कबीर जीउ के सलोक (२१ अध्याय क्विक-नेविगेटर सहित)',
      pb: '੧੭ ਰਾਗਾਂ ਦੇ ਸ਼ਬਦ ਅਤੇ ਸਲੋਕ ਭਗਤ ਕਬੀਰ ਜੀਉ ਕੇ',
      en: 'Sacred Shabads & Saloks across 17 Raags (with 21-Chapter Quick Navigator)',
    },
  },
  {
    id: 'slot-9-kar-nainon',
    slotNumber: 9,
    category: 'library',
    label: '#9: कर नैनों दीदार',
    title: {
      hi: '#9: कर नैनों दीदार',
      pb: '#9: ਕਰ ਨੈਨੋਂ ਦੀਦਾਰ',
      en: '#9: Kar Nainon Deedar',
    },
    targetSlug: 'kar-nainon-deedar',
    targetViews: ['grantha', 'nitnem-gutka'],
    nativeReaderHandled: true,
    description: {
      hi: 'काया-भेद, अनहद नाद एवं सुरति-योग की ३२ कड़ियाँ',
      pb: 'ਕਾਇਆ ਭੇਦ ਅਤੇ ਅਨਹਦ ਨਾਦ ਦੀਆਂ ੩੨ ਕੜੀਆਂ',
      en: 'Inner sanctuary ascension and 32 sacred stanzas',
    },
  },
  {
    id: 'slot-10-santo-shabdai',
    slotNumber: 10,
    category: 'library',
    label: '#10: संतो शबदई शबद बखाना',
    title: {
      hi: '#10: संतो शबदई शबद बखाना',
      pb: '#10: ਸੰਤੋ ਸ਼ਬਦਈ ਸ਼ਬਦ ਬਖਾਨਾ',
      en: '#10: Santo Shabdai Shabd',
    },
    targetSlug: 'santo-shabdai-shabd',
    targetViews: ['grantha', 'nitnem-gutka'],
    nativeReaderHandled: true,
    description: {
      hi: 'पंच शब्द, पंच मुद्रा एवं निःअक्षर सत्यनाम भेद',
      pb: 'ਪੰਜ ਸ਼ਬਦ, ਪੰਜ ਮੁਦ੍ਰਾ ਅਤੇ ਨਿਃਅੱਖਰ ਸਤਯਨਾਮ ਭੇਦ',
      en: 'Five Shabads, five Mudras & Nish-Akshar Satyanaam',
    },
  },
  {
    id: 'slot-11-satyanaam-sutra',
    slotNumber: 11,
    category: 'library',
    label: '#11: सत्यनाम एवं सारशब्द',
    title: {
      hi: '#11: सत्यनाम एवं सारशब्द',
      pb: '#11: ਸਤਯਨਾਮ ਅਤੇ ਸਾਰਸ਼ਬਦ',
      en: '#11: Satyanaam & Saar Shabd',
    },
    targetSlug: 'satyanaam-bodh',
    targetViews: ['satya-naam'],
    description: {
      hi: 'सत्यनाम महिमा, सारशब्द एवं अमरलोक बोध संग्रह',
      pb: 'ਸਤਯਨਾਮ ਮਹਿਮਾ, ਸਾਰਸ਼ਬਦ ਅਤੇ ਅਮਰਲੋਕ ਬੋਧ ਸੰਗ੍ਰਹਿ',
      en: 'Satyanaam Maha Margdarshika & Saar Shabd revelation',
    },
  },
  {
    id: 'slot-12-master-granth',
    slotNumber: 12,
    category: 'library',
    label: '#12: सतगुरु कबीर अमृतवाणी संग्रह',
    title: {
      hi: '#12: सतगुरु कबीर अमृतवाणी संग्रह',
      pb: '#12: ਸਤਗੁਰੂ ਕਬੀਰ ਅੰਮ੍ਰਿਤਬਾਣੀ ਸੰਗ੍ਰਹਿ',
      en: '#12: Satguru Kabir Amritvani Sangrah',
    },
    targetSlug: 'amritvani-sangrah',
    targetViews: ['amritvani-sangrah'],
    nativeReaderHandled: true,
    description: {
      hi: 'सतगुरु कबीर साहेब के पावन अमृतवाणी पद, ५-चरणीय व्याख्या एवं ऑडियो पाठ',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਅੰਮ੍ਰਿਤਬਾਣੀ ਪਦ, ੫-ਚਰਣੀ ਵਿਆਖਿਆ ਤੇ ਆਡੀਓ ਪਾਠ',
      en: 'Sacred Amritvani verses with 5-stage commentary & audio recitation',
    },
  },
  {
    id: 'slot-13-daily-sakhi',
    slotNumber: 13,
    category: 'library',
    label: '#13: दैनिक पावन साखी (आज का अमृत वचन)',
    title: {
      hi: '#13: दैनिक पावन साखी (आज का अमृत वचन)',
      pb: '#13: ਦੈਨਿਕ ਪਾਵਨ ਸਾਖੀ (ਅੱਜ ਦਾ ਅੰਮ੍ਰਿਤ ਬਚਨ)',
      en: '#13: Daily Pawan Sakhi',
    },
    targetSlug: 'daily',
    targetViews: ['daily'],
    description: {
      hi: 'दैनिक पावन साखी होम कार्ड पर विशेष पावन वचन व संदर्भ',
      pb: 'ਦੈਨਿਕ ਪਾਵਨ ਸਾਖੀ ਹੋਮ ਕਾਰਡ ਲਈ ਵਿਸ਼ੇਸ਼ ਪਾਵਨ ਬਚਨ',
      en: 'Featured verse & contemplation note for the Daily Sakhi home card',
    },
  },
  {
    id: 'slot-14-divine-darshan',
    slotNumber: 14,
    category: 'library',
    label: '#14: सतगुरु कबीर साहेब दिव्य पावन दर्शन',
    title: {
      hi: '#14: सतगुरु कबीर साहेब दिव्य पावन दर्शन',
      pb: '#14: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: '#14: Satguru Kabir Saheb Divine Sacred Darshan',
    },
    targetSlug: 'divine-darshan',
    targetViews: ['divine-darshan'],
    description: {
      hi: 'दिव्य दर्शन कार्ड में पावन स्तुति, आरती एवं ध्यान वचन',
      pb: 'ਦਿਵਯ ਦਰਸ਼ਨ ਕਾਰਡ ਵਿੱਚ ਪਾਵਨ ਉਸਤਤ ਅਤੇ ਧਿਆਨ ਬਚਨ',
      en: 'Sacred Darshan meditation verses and reverence notes',
    },
  },
  {
    id: 'slot-15-akhand-path',
    slotNumber: 15,
    category: 'library',
    label: '#15: अखंड साखी पाठ (अविराम श्रवण)',
    title: {
      hi: '#15: अखंड साखी पाठ (अविराम श्रवण)',
      pb: '#15: ਅਖੰਡ ਸਾਖੀ ਪਾਠ (ਨਿਰੰਤਰ ਸ਼੍ਰਵਣ)',
      en: '#15: Akhand Sakhi Path',
    },
    targetSlug: 'akhand-path',
    targetViews: ['akhand-path'],
    description: {
      hi: 'अखंड साखी पाठ कार्ड हेतु विशेष पावन साखियाँ व पाठ क्रम',
      pb: 'ਅਖੰਡ ਸਾਖੀ ਪਾਠ ਲਈ ਵਿਸ਼ੇਸ਼ ਸਾਖੀਆਂ ਅਤੇ ਪਾਠ ਕ੍ਰਮ',
      en: 'Supplemental sakhis and continuous recitation sequence',
    },
  },
  {
    id: 'slot-16-aarti-sanctuary',
    slotNumber: 16,
    category: 'sadhana',
    label: '#16: अलौकिक संध्या आरती एवं प्रभात गान',
    title: {
      hi: '#16: अलौकिक संध्या आरती एवं प्रभात गान',
      pb: '#16: ਅਲੌਕਿਕ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਪ੍ਰਭਾਤ ਮੰਗਲ ਗਾਨ',
      en: '#16: Evening Aarti & Morning Chants',
    },
    targetSlug: 'aarti-sanctuary',
    targetViews: ['aarti-sanctuary'],
    description: {
      hi: 'संध्या आरती, प्रभात मंगल गान एवं स्तुति संग्रह कार्ड',
      pb: 'ਸੰਧਿਆ ਆਰਤੀ, ਪ੍ਰਭਾਤ ਮੰਗਲ ਗਾਨ ਤੇ ਉਸਤਤ ਸੰਗ੍ਰਹਿ',
      en: 'Evening Aarti hymns, Prabhat Mangal Gaan & prayer stanzas',
    },
  },
  {
    id: 'slot-17-aatma-bhushan',
    slotNumber: 17,
    category: 'library',
    label: '#17: आत्मा के १६ भूषण व ज्ञान-चक्र',
    title: {
      hi: '#17: आत्मा के १६ भूषण व ज्ञान-चक्र',
      pb: '#17: ਆਤਮਾ ਦੇ ੧੬ ਭੂਸ਼ਣ ਤੇ ਗਿਆਨ-ਚੱਕਰ',
      en: '#17: 16 Attributes of Soul & Gyan-Chakra',
    },
    targetSlug: 'aatma-bhushan',
    targetViews: ['aatma-bhushan', 'gyan-chakra'],
    description: {
      hi: 'सत्य, संतोष, दया, क्षमा आदि १६ आत्म-गुण एवं ज्ञान-चक्र कार्ड',
      pb: 'ਸਤ, ਸੰਤੋਖ, ਦਇਆ, ਖਿਮਾ ਆਦਿ ੧੬ ਆਤਮ-ਗੁਣ ਤੇ ਗਿਆਨ-ਚੱਕਰ',
      en: '16 sacred virtues of the soul & Gyan-Chakra wisdom notes',
    },
  },
  {
    id: 'slot-18-hukamnama',
    slotNumber: 18,
    category: 'library',
    label: '#18: पावन दैनिक हुकमनामा साहेब',
    title: {
      hi: '#18: पावन दैनिक हुकमनामा साहेब',
      pb: '#18: ਪਾਵਨ ਦੈਨਿਕ ਹੁਕਮਨਾਮਾ ਸਾਹੇਬ',
      en: '#18: Daily Hukamnama (Sri Guru Granth Sahib)',
    },
    targetSlug: 'hukamnama',
    targetViews: ['hukamnama'],
    description: {
      hi: 'दैनिक हुकमनामा कार्ड हेतु पावन शब्द, राग व भावार्थ',
      pb: 'ਦੈਨਿਕ ਹੁਕਮਨਾਮਾ ਕਾਰਡ ਲਈ ਪਾਵਨ ਸ਼ਬਦ, ਰਾਗ ਤੇ ਅਰਥ',
      en: 'Daily Hukamnama shabads, raag references & translations',
    },
  },
  {
    id: 'slot-19-das-sutra',
    slotNumber: 19,
    category: 'library',
    label: '#19: सतगुरु कबीर साहेब के १० पावन सूत्र',
    title: {
      hi: '#19: सतगुरु कबीर साहेब के १० पावन सूत्र',
      pb: '#19: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ੧੦ ਪਾਵਨ ਸੂਤਰ',
      en: '#19: Satguru Kabir Saheb 10 Sacred Sutras',
    },
    targetSlug: 'das-sutra',
    targetViews: ['das-sutra'],
    description: {
      hi: 'सत्य वचन १० पावन सूत्र कार्ड हेतु सूत्र, दोहे एवं व्याख्या',
      pb: 'ਸਤਗੁਰੂ ਜੀ ਦੇ ੧੦ ਪਾਵਨ ਸੂਤਰ ਕਾਰਡ ਲਈ ਸੂਤਰ ਅਤੇ ਵਿਆਖਿਆ',
      en: '10 Foundational Spiritual Sutras & daily practice reflections',
    },
  },
  {
    id: 'slot-20-dainik-chintan',
    slotNumber: 20,
    category: 'library',
    label: '#20: दैनिक चिंतन एवं मनन',
    title: {
      hi: '#20: दैनिक चिंतन एवं मनन',
      pb: '#20: ਦੈਨਿਕ ਚਿੰਤਨ ਤੇ ਮਨਨ',
      en: '#20: Daily Contemplation',
    },
    targetSlug: 'dainik-chintan',
    targetViews: ['dainik-chintan'],
    nativeReaderHandled: true,
    description: {
      hi: 'अंतर्मुखी विचार, आत्म-मंथन प्रश्न एवं चिंतन संदेश',
      pb: 'ਅੰਤਰਮੁਖੀ ਵਿਚਾਰ, ਆਤਮ-ਮੰਥਨ ਪ੍ਰਸ਼ਨ ਅਤੇ ਚਿੰਤਨ ਸੰਦੇਸ਼',
      en: 'Daily introspection prompts & spiritual contemplation cards',
    },
  },
  {
    id: 'slot-21-damakheda-index',
    slotNumber: 21,
    category: 'studio',
    label: '#21: सतगुरु कबीर दिव्य दर्शन एवं पावन चित्र दीर्घा',
    title: {
      hi: '#21: सतगुरु कबीर दिव्य दर्शन एवं पावन चित्र दीर्घा',
      pb: '#21: ਸਤਗੁਰੂ ਕਬੀਰ ਦਿਵਯ ਦਰਸ਼ਨ ਤੇ ਪਾਵਨ ਚਿੱਤਰ ਗੈਲਰੀ',
      en: '#21: Satguru Kabir Divya Darshan & Sacred Gallery',
    },
    targetSlug: 'divya-darshan-gallery',
    targetViews: ['divya-darshan-gallery'],
    nativeReaderHandled: true,
    description: {
      hi: 'पावन चित्र दीर्घा, दिव्य आश्रम दर्शन, फोटो अपलोड एवं HD दर्शन मोड',
      pb: 'ਪਾਵਨ ਚਿੱਤਰ ਗੈਲਰੀ, ਦਿਵਯ ਆਸ਼ਰਮ ਦਰਸ਼ਨ, ਫ਼ੋਟੋ ਅੱਪਲੋਡ ਤੇ HD ਦਰਸ਼ਨ',
      en: 'Sacred image gallery with HD lightbox & uncropped photo uploads',
    },
  },
  {
    id: 'slot-22-bhajan-repository',
    slotNumber: 22,
    category: 'sadhana',
    label: '#22: सतगुरु कबीर पावन चौका आरती एवं मंगल पाठ',
    title: {
      hi: '#22: सतगुरु कबीर पावन चौका आरती एवं मंगल पाठ',
      pb: '#22: ਸਤਗੁਰੂ ਕਬੀਰ ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ ਤੇ ਮੰਗਲ ਪਾਠ',
      en: '#22: Satguru Kabir Pawan Chouka Aarti & Mangal Path',
    },
    targetSlug: 'chouka-aarti-mangal',
    targetViews: ['chouka-aarti-mangal'],
    nativeReaderHandled: true,
    description: {
      hi: 'पावन चौका आरती, मंगल पाठ, आरती स्तुति एवं पावन अरदास संग्रह',
      pb: 'ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ, ਮੰਗਲ ਪਾਠ, ਆਰਤੀ ਉਸਤਤ ਤੇ ਪਾਵਨ ਅਰਦਾਸ',
      en: 'Chouka Aarti, Mangal Path & sacred Ardas prayers',
    },
  },
  {
    id: 'slot-23-dhun',
    slotNumber: 23,
    category: 'knowledge',
    label: '#23: सतगुरु कबीर आध्यात्मिक शंका-समाधान एवं सतगुरु वचन',
    title: {
      hi: '#23: सतगुरु कबीर आध्यात्मिक शंका-समाधान एवं सतगुरु वचन',
      pb: '#23: ਸਤਗੁਰੂ ਕਬੀਰ ਅਧਿਆਤਮਿਕ ਸ਼ੰਕਾ-ਸਮਾਧਾਨ ਤੇ ਸਤਗੁਰੂ ਬਚਨ',
      en: '#23: Satguru Kabir Spiritual Q&A & Satguru Vachan',
    },
    targetSlug: 'shanka-samadhan',
    targetViews: ['shanka-samadhan'],
    nativeReaderHandled: true,
    description: {
      hi: 'आध्यात्मिक शंका-समाधान, पंथिक प्रश्नोत्तर एवं ऑफ़लाइन सतगुरु वचन खोज',
      pb: 'ਅਧਿਆਤਮਿਕ ਸ਼ੰਕਾ-ਸਮਾਧਾਨ, ਪੰਥਕ ਪ੍ਰਸ਼ਨੋਤਰੀ ਤੇ ਆਫ਼ਲਾਈਨ ਸਤਗੁਰੂ ਬਚਨ ਖੋਜ',
      en: 'Spiritual Q&A sanctuary & offline Satguru Vachan answers',
    },
  },
  {
    id: 'slot-24-mantra-tracker',
    slotNumber: 24,
    category: 'sadhana',
    label: '#24: नाम-सिमरन आवर्तन (जप माला काउंटर)',
    title: {
      hi: '#24: नाम-सिमरन आवर्तन (जप माला काउंटर)',
      pb: '#24: ਨਾਮ-ਸਿਮਰਨ (ਮਾਲਾ ਜਾਪ ਕਾਊਂਟਰ)',
      en: '#24: Simran & Jaap Counter',
    },
    targetSlug: 'mantra-tracker',
    targetViews: ['mantra-tracker'],
    description: {
      hi: 'सत्यनाम जप माला, श्वास-सुमिरन व मंत्र लक्ष्य प्रेरणा',
      pb: 'ਸਤਯਨਾਮ ਜਪ ਮਾਲਾ, ਸ਼ਵਾਸ-ਸੁਮਿਰਨ ਤੇ ਟੀਚੇ ਦੀ ਪ੍ਰੇਰਣਾ',
      en: '108-bead Simran mala guidance & mantra instructions',
    },
  },
  {
    id: 'slot-25-meditation-timer',
    slotNumber: 25,
    category: 'sadhana',
    label: '#25: सुमिरन टाइमर एवं आत्म-ध्यान',
    title: {
      hi: '#25: सुमिरन टाइमर एवं आत्म-ध्यान',
      pb: '#25: ਸੁਮਿਰਨ ਟਾਈਮਰ ਤੇ ਆਤਮ-ਧਿਆਨ',
      en: '#25: Sumiran & Meditation Timer',
    },
    targetSlug: 'meditation-timer',
    targetViews: ['meditation-timer'],
    description: {
      hi: 'ध्यान सत्र विधि, शून्य समाधि एवं अनहद नाद निर्देश',
      pb: 'ਧਿਆਨ ਸੈਸ਼ਨ ਵਿਧੀ, ਸੁੰਨ ਸਮਾਧੀ ਤੇ ਅਨਹਦ ਨਾਦ ਨਿਰਦੇਸ਼',
      en: 'Meditation interval prompts & silent contemplation guides',
    },
  },
  {
    id: 'slot-26-spiritual-discipline',
    slotNumber: 26,
    category: 'sadhana',
    label: '#26: पंचामृत नेम एवं साधना ट्रैकर',
    title: {
      hi: '#26: पंचामृत नेम एवं साधना ट्रैकर',
      pb: '#26: ਪੰਚਾਮ੍ਰਿਤ ਨੇਮ ਤੇ ਸਾਧਨਾ ਟਰੈਕਰ',
      en: '#26: Panchamrit Vows Tracker',
    },
    targetSlug: 'spiritual-discipline',
    targetViews: ['spiritual-discipline'],
    description: {
      hi: 'सत्य, दया, शील, क्षमा, संतोष एवं सात्विक दिनचर्या नियम',
      pb: 'ਸਤ, ਦਇਆ, ਸ਼ੀਲ, ਖਿਮਾ, ਸੰਤੋਖ ਅਤੇ ਸਾਤਵਿਕ ਨੇਮ',
      en: 'Panchamrit vows, daily discipline & sattvic routine rules',
    },
  },
  {
    id: 'slot-27-growth-dashboard',
    slotNumber: 27,
    category: 'sadhana',
    label: '#27: आध्यात्मिक स्वाध्याय एवं साधना डैशबोर्ड',
    title: {
      hi: '#27: आध्यात्मिक स्वाध्याय एवं साधना डैशबोर्ड',
      pb: '#27: ਸਾਧਨਾ ਪ੍ਰਗਤੀ ਡੈਸ਼ਬੋਰਡ',
      en: '#27: Spiritual Growth Dashboard',
    },
    targetSlug: 'growth-dashboard',
    targetViews: ['growth-dashboard'],
    description: {
      hi: 'साधना स्तर, माइलस्टोन विवरण एवं प्रगति मार्गदर्शन',
      pb: 'ਸਾਧਨਾ ਪੱਧਰ, ਮੀਲ-ਪੱਥਰ ਵੇਰਵਾ ਤੇ ਪ੍ਰਗਤੀ ਮਾਰਗਦਰਸ਼ਨ',
      en: 'Spiritual growth milestones & seeker progress insights',
    },
  },
  {
    id: 'slot-28-sadhana-goals',
    slotNumber: 28,
    category: 'sadhana',
    label: '#28: दैनिक साधना लक्ष्य एवं संकल्प',
    title: {
      hi: '#28: दैनिक साधना लक्ष्य एवं संकल्प',
      pb: '#28: ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ ਟੀਚੇ ਤੇ ਸੰਕਲਪ',
      en: '#28: Daily Sadhana Goals Tracker',
    },
    targetSlug: 'sadhana-goals',
    targetViews: ['sadhana-goals'],
    description: {
      hi: 'दैनिक स्वाध्याय, जप व ध्यान संकल्प कार्ड डेटा',
      pb: 'ਰੋਜ਼ਾਨਾ ਸਵਾਧਿਆਏ, ਜਾਪ ਤੇ ਧਿਆਨ ਸੰਕਲਪ ਕਾਰਡ',
      en: 'Daily sadhana resolutions, targets & streak guidance',
    },
  },
  {
    id: 'slot-29-divine-guidance',
    slotNumber: 29,
    category: 'library',
    label: '#29: सतगुरु दिव्य आदेश एवं मार्गदर्शन',
    title: {
      hi: '#29: सतगुरु दिव्य आदेश एवं मार्गदर्शन',
      pb: '#29: ਸਤਗੁਰੂ ਦਿਵਯ ਆਦੇਸ਼ ਤੇ ਮਾਰਗਦਰਸ਼ਨ',
      en: '#29: Divine Guidance Oracle',
    },
    targetSlug: 'divine-guidance',
    targetViews: ['divine-guidance'],
    description: {
      hi: 'जीवन की दुविधाओं के आध्यात्मिक समाधान व दिव्य वचन',
      pb: 'ਜੀਵਨ ਦੀਆਂ ਉਲਝਣਾਂ ਦੇ ਅਧਿਆਤਮਕ ਹੱਲ ਤੇ ਦਿਵਯ ਬਚਨ',
      en: 'Divine counsel cards & spiritual clarity verses',
    },
  },
  {
    id: 'slot-30-community-board',
    slotNumber: 30,
    category: 'explore',
    label: '#30: साधना मंच (सत्संग संवाद)',
    title: {
      hi: '#30: साधना मंच (सत्संग संवाद)',
      pb: '#30: ਸਾਧਨਾ ਮੰਚ (ਸਤਿਸੰਗ ਸੰਵਾਦ)',
      en: '#30: Sadhana Community Board',
    },
    targetSlug: 'community-board',
    targetViews: ['community-board'],
    nativeReaderHandled: true,
    description: {
      hi: 'सत्संग सूचनाएँ, संत अनुभव व सामुदायिक विचार संवाद',
      pb: 'ਸਤਿਸੰਗ ਸੂਚਨਾਵਾਂ, ਸੰਤ ਅਨੁਭਵ ਤੇ ਵਿਚਾਰ ਸੰਵਾਦ',
      en: 'Satsang announcements, saint reflections & community notes',
    },
  },
  {
    id: 'slot-31-audio-library',
    slotNumber: 31,
    category: 'sadhana',
    label: '#31: अमर वाणी ऑडियो लाइब्रेरी',
    title: {
      hi: '#31: अमर वाणी ऑडियो लाइब्रेरी',
      pb: '#31: ਅਮਰ ਬਾਣੀ ਆਡੀਓ ਲਾਇਬ੍ਰੇਰੀ',
      en: '#31: Amar Vani Audio Library',
    },
    targetSlug: 'audio-library',
    targetViews: ['audio-library'],
    description: {
      hi: 'पावन कबीर वाणी भजन व ऑडियो ट्रैक विवरण',
      pb: 'ਪਾਵਨ ਕਬੀਰ ਬਾਣੀ ਭਜਨ ਤੇ ਆਡੀਓ ਟ੍ਰੈਕ ਵੇਰਵਾ',
      en: 'Devotional audio tracks, lyrics & recording notes',
    },
  },
  {
    id: 'slot-32-satsang-video',
    slotNumber: 32,
    category: 'sadhana',
    label: '#32: पावन सत्संग वीडियो संग्रह',
    title: {
      hi: '#32: पावन सत्संग वीडियो संग्रह',
      pb: '#32: ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਸੰਗ੍ਰਹਿ',
      en: '#32: Satsang Video Discourses',
    },
    targetSlug: 'satsang-video',
    targetViews: ['satsang-video'],
    description: {
      hi: 'ऑफ़लाइन फ़ाइल व MP4 (MEDIA_TYPE: video) पावन सत्संग वीडियो प्रविष्टियाँ',
      pb: 'ਆਫ਼ਲਾਈਨ ਫ਼ਾਈਲ ਤੇ MP4 (MEDIA_TYPE: video) ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਇੰਦਰਾਜ',
      en: 'Offline & MP4 (MEDIA_TYPE: video) Satsang video entries',
    },
  },
  {
    id: 'slot-33-swadhyay',
    slotNumber: 33,
    category: 'knowledge',
    label: '#33: सतगुरु साखी स्वाध्याय एवं प्रश्नोत्तरी पद्धति',
    title: {
      hi: '#33: सतगुरु साखी स्वाध्याय एवं प्रश्नोत्तरी पद्धति',
      pb: '#33: ਸਤਗੁਰੂ ਸਾਖੀ ਸਵਾਧਿਆਏ ਤੇ ਪ੍ਰਸ਼ਨਾਵਲੀ',
      en: '#33: Sakhi Swadhyay & Spiritual Quiz',
    },
    targetSlug: 'swadhyay',
    targetViews: ['swadhyay', 'quiz'],
    description: {
      hi: '११-चरणीय स्वाध्याय विश्लेषण, दृष्टांत एवं प्रश्नोत्तरी डेटा',
      pb: '੧੧-ਚਰਣੀ ਸਵਾਧਿਆਏ ਵਿਆਖਿਆ, ਦ੍ਰਿਸ਼ਟਾਂਤ ਤੇ ਪ੍ਰਸ਼ਨਾਵਲੀ',
      en: '11-step deep Swadhyay notes, parables & quiz commentary',
    },
  },
  {
    id: 'slot-34-ulatvasi-quiz',
    slotNumber: 34,
    category: 'knowledge',
    label: '#34: उलटबांसी 3D पहेली प्रश्नोत्तरी',
    title: {
      hi: '#34: उलटबांसी 3D पहेली प्रश्नोत्तरी',
      pb: '#34: ਉਲਟਬਾਂਸੀ 3D ਬੁਝਾਰਤ ਕੁਇਜ਼',
      en: '#34: Ulatbaasi 3D Quiz',
    },
    targetSlug: 'ulatvasi-quiz',
    targetViews: ['ulatvasi-quiz'],
    description: {
      hi: 'उलटबांसी 3D गेमिंग प्रश्नोत्तरी के गूढ़ प्रश्न व उत्तर व्याख्या',
      pb: 'ਉਲਟਬਾਂਸੀ 3D ਕੁਇਜ਼ ਦੇ ਗੂੜ੍ਹ ਪ੍ਰਸ਼ਨ ਤੇ ਉੱਤਰ ਵਿਆਖਿਆ',
      en: 'Ulatbaasi 3D quiz riddles, mystic keys & explanations',
    },
  },
  {
    id: 'slot-35-doha-memory',
    slotNumber: 35,
    category: 'studio',
    label: '#35: दोहा स्मृति ट्रेनर (चेतावनी वाणी)',
    title: {
      hi: '#35: दोहा स्मृति ट्रेनर (चेतावनी वाणी)',
      pb: '#35: ਦੋਹਾ ਮੈਮੋਰੀ ਟ੍ਰੇਨਰ',
      en: '#35: Doha Memory Trainer',
    },
    targetSlug: 'doha-memory',
    targetViews: ['doha-memory'],
    description: {
      hi: 'कंठस्थ करने हेतु पावन दोहे, रिक्त स्थान व अर्थ',
      pb: 'ਕੰਠ ਕਰਨ ਲਈ ਪਾਵਨ ਦੋਹੇ, ਖ਼ਾਲੀ ਥਾਂ ਤੇ ਅਰਥ',
      en: 'Couplet memorization exercises, missing words & meanings',
    },
  },
  {
    id: 'slot-36-chetavani-saarang',
    slotNumber: 36,
    category: 'library',
    label: '#36: चेतावनी सारंग दोहे',
    title: {
      hi: '#36: चेतावनी सारंग दोहे',
      pb: '#36: ਚੇਤਾਵਨੀ ਸਾਰੰਗ ਦੋਹੇ',
      en: '#36: Chetawani Saarang',
    },
    targetSlug: 'chetavani-saarang',
    targetViews: ['chetavani-saarang'],
    description: {
      hi: 'काल के चक्र से जागृति देने वाले चेतावनी सारंग दोहे',
      pb: 'ਕਾਲ ਦੇ ਚੱਕਰ ਤੋਂ ਸੁਚੇਤ ਕਰਨ ਵਾਲੇ ਚੇਤਾਵਨੀ ਦੋਹੇ',
      en: 'Awakening & warning couplets of Chetawani Saarang',
    },
  },
  {
    id: 'slot-37-shabd-kosha',
    slotNumber: 37,
    category: 'knowledge',
    label: '#37: सतगुरु कबीर शब्द-अमृत कोश (शब्दावली)',
    title: {
      hi: '#37: सतगुरु कबीर शब्द-अमृत कोश (शब्दावली)',
      pb: '#37: ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦ-ਅੰਮ੍ਰਿਤ ਕੋਸ਼ (ਸ਼ਬਦਾਵਲੀ)',
      en: '#37: Shabd-Amrit Kosha (Sacred Glossary)',
    },
    targetSlug: 'shabd-kosha',
    targetViews: ['shabd-kosha'],
    description: {
      hi: 'संधुक्कड़ी, योग व गूढ़ आध्यात्मिक शब्दों का शब्दकोश डेटा',
      pb: 'ਸੰਧੁੱਕੜੀ, ਯੋਗ ਅਤੇ ਅਧਿਆਤਮਕ ਸ਼ਬਦਾਂ ਦਾ ਕੋਸ਼ ਡੇਟਾ',
      en: 'Lexicon entries, archaic Kabir terms & spiritual definitions',
    },
  },
  {
    id: 'slot-38-life-journey',
    slotNumber: 38,
    category: 'knowledge',
    label: '#38: सतगुरु कबीर साहेब परिचय एवं चारों युग लीलाएं',
    title: {
      hi: '#38: सतगुरु कबीर साहेब परिचय एवं चारों युग लीलाएं',
      pb: '#38: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਰਿਚਯ ਤੇ ਚਾਰੇ ਜੁੱਗ ਲੀਲਾਵਾਂ',
      en: '#38: Satguru Kabir Biography & Four Yugas',
    },
    targetSlug: 'life-journey',
    targetViews: ['life-journey'],
    description: {
      hi: 'सत्ययुग, त्रेता, द्वापर व कलयुग में सतगुरु कबीर साहेब प्राकट्य परिचय',
      pb: 'ਚਾਰਾਂ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਪ੍ਰਕਾਸ਼ ਪਰਿਚਯ',
      en: 'Historical biography & four-era manifestation records',
    },
  },
  {
    id: 'slot-39-sacred-leelas',
    slotNumber: 39,
    category: 'knowledge',
    label: '#39: सतगुरु अमर लीलाएं व कथाएं',
    title: {
      hi: '#39: सतगुरु अमर लीलाएं व कथाएं',
      pb: '#39: ਸਤਗੁਰੂ ਅਮਰ ਲੀਲ੍ਹਾਵਾਂ ਤੇ ਕਥਾਵਾਂ',
      en: '#39: Sacred Leelas & Episodes',
    },
    targetSlug: 'sacred-leelas',
    targetViews: ['sacred-leelas'],
    description: {
      hi: 'सतगुरु कबीर साहेब जी की २५ पावन लीलाएं एवं दृष्टांत कथाएं',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀਆਂ ਪਾਵਨ ਲੀਲ੍ਹਾ-ਕਥਾਵਾਂ',
      en: 'Sacred leelas, parables & historical episodes',
    },
  },
  {
    id: 'slot-40-acharya-parampara',
    slotNumber: 40,
    category: 'knowledge',
    label: '#40: आचार्य परंपरा व वंश बयालीस महिमा',
    title: {
      hi: '#40: आचार्य परंपरा व वंश बयालीस महिमा',
      pb: '#40: ਆਚਾਰਯ ਪਰੰਪਰਾ ਅਤੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਮਹਿਮਾ',
      en: '#40: Acharya Parampara & Vansh Bayalis',
    },
    targetSlug: 'acharya-parampara',
    targetViews: ['acharya-parampara'],
    description: {
      hi: 'चारों युग परिचय, पावन साखियाँ, वंश बयालीस महिमा एवं १ से १६ वंशाचार्य विवरण',
      pb: 'ਚਾਰੇ ਜੁੱਗ ਪਰਿਚੈ, ਪਾਵਨ ਸਾਖੀਆਂ, ਵੰਸ਼ ਬਿਆਲੀਸ ਮਹਿਮਾ ਅਤੇ ੧ ਤੋਂ ੧੬ ਵੰਸ਼ਾਚਾਰਯ ਵੇਰਵਾ',
      en: 'Four-Yuga intro, Sakhis, Vansh Bayalis glory & Vansh 1–16 Acharyas',
    },
  },
  {
    id: 'slot-41-discourse-engine',
    slotNumber: 41,
    category: 'knowledge',
    label: '#41: ५-चरणीय पावन प्रवचन इंजन',
    title: {
      hi: '#41: ५-चरणीय पावन प्रवचन इंजन',
      pb: '#41: ੫-ਚਰਣੀ ਪਾਵਨ ਪ੍ਰਵਚਨ ਇੰਜਣ',
      en: '#41: 5-Step Discourse Engine',
    },
    targetSlug: 'discourse-engine',
    targetViews: ['discourse-engine'],
    description: {
      hi: 'सत्संग प्रवचन रूपरेखा, सार-तत्व एवं अभ्यास चरण',
      pb: 'ਸਤਿਸੰਗ ਪ੍ਰਵਚਨ ਰੂਪਰੇਖਾ, ਸਾਰ-ਤੱਤ ਤੇ ਅਭਿਆਸ ਚਰਣ',
      en: 'Structured 5-step discourse talks & takeaways',
    },
  },
  {
    id: 'slot-42-prashnottari',
    slotNumber: 42,
    category: 'knowledge',
    label: '#42: पंथिक प्रश्नोत्तरी (चौका-आरती विधि)',
    title: {
      hi: '#42: पंथिक प्रश्नोत्तरी (चौका-आरती विधि)',
      pb: '#42: ਪੰਥਕ ਪ੍ਰਸ਼ਨੋਤਰੀ (ਚੌਕਾ-ਆਰਤੀ ਵਿਧੀ)',
      en: '#42: Panthic Prashnottari (Chouka Vidhi)',
    },
    targetSlug: 'prashnottari',
    targetViews: ['grantha', 'swadhyay'],
    description: {
      hi: 'चौका-आरती विधि, परवाना, गुरु दीक्षा एवं पंथिक प्रश्नोत्तरी',
      pb: 'ਚੌਕਾ-ਆਰਤੀ ਵਿਧੀ, ਪਰਵਾਨਾ ਤੇ ਪੰਥਕ ਸਵਾਲ-ਜਵਾਬ',
      en: 'Panthic Q&A on Chouka Aarti rituals & core beliefs',
    },
  },
  {
    id: 'slot-43-jantri',
    slotNumber: 43,
    category: 'explore',
    label: '#43: साहेब जंत्री (आध्यात्मिक कैलेंडर)',
    title: {
      hi: '#43: साहेब जंत्री (आध्यात्मिक कैलेंडर)',
      pb: '#43: ਸਾਹੇਬ ਜੰਤਰੀ (ਰੂਹਾਨੀ ਕੈਲੰਡਰ)',
      en: '#43: Spiritual Jantri Calendar',
    },
    targetSlug: 'jantri',
    targetViews: ['jantri'],
    description: {
      hi: 'पूर्णिमा (चौका-आरती), अमावस्या, संक्रांति, कबीर प्रकट दिवस एवं प्रमुख कबीर पर्व तिथियाँ',
      pb: 'ਪੂਰਨਮਾਸ਼ੀ, ਮੱਸਿਆ, ਸੰਗਰਾਂਦ, ਕਬੀਰ ਪ੍ਰਗਟ ਦਿਵਸ ਤੇ ਪਾਵਨ ਤਿਥੀਆਂ',
      en: 'Sacred lunar dates, Prakatya Divas, Purnima & Panth calendar events',
    },
  },
  {
    id: 'slot-44-sacred-ashrams',
    slotNumber: 44,
    category: 'explore',
    label: '#44: सतगुरु पावन आश्रम व तीर्थ स्थान',
    title: {
      hi: '#44: सतगुरु पावन आश्रम व तीर्थ स्थान',
      pb: '#44: ਸਤਗੁਰੂ ਪਾਵਨ ਆਸ਼ਰਮ ਤੇ ਤੀਰਥ ਅਸਥਾਨ',
      en: '#44: Sacred Ashrams & Pilgrimages',
    },
    targetSlug: 'sacred-ashrams',
    targetViews: ['sacred-ashrams'],
    description: {
      hi: 'लहरतारा, कबीर चौरा काशी, जगन्नाथ पुरी, मगहर, बांधवगढ़, कवर्धा व दामाखेड़ा धाम विवरण',
      pb: 'ਲਹਿਰਤਾਰਾ, ਕਬੀਰ ਚੌਰਾ ਕਾਸ਼ੀ, ਜਗਨਨਾਥ ਪੁਰੀ, ਮਗਹਰ, ਬਾਂਧਵਗੜ੍ਹ, ਕਵਰਧਾ ਤੇ ਦਾਮਾਖੇੜਾ ਧਾਮ ਵੇਰਵਾ',
      en: 'Pilgrimage guides, histories & visiting details for 7 historic Ashrams',
    },
  },
  {
    id: 'slot-45-universe-map',
    slotNumber: 45,
    category: 'explore',
    label: '#45: ब्रह्मांड दर्शन (सृष्टि व लोक रचना)',
    title: {
      hi: '#45: ब्रह्मांड दर्शन (सृष्टि व लोक रचना)',
      pb: '#45: ਬ੍ਰਹਮੰਡ ਦਰਸ਼ਨ (ਸ੍ਰਿਸ਼ਟੀ ਤੇ ਲੋਕ ਰਚਨਾ)',
      en: '#45: Universe Map (Brahmand Darshan)',
    },
    targetSlug: 'universe-map',
    targetViews: ['universe-map'],
    description: {
      hi: 'पिंड-ब्रह्मांड, २१ ब्रह्मांड व अमरलोक/सत्यलोक आरोहण विवरण',
      pb: 'ਪਿੰਡ-ਬ੍ਰਹਮੰਡ, ੨੧ ਬ੍ਰਹਮੰਡ ਤੇ ਅਮਰਲੋਕ ਨਕਸ਼ਾ ਵੇਰਵਾ',
      en: 'Cosmological map layers, realms & Amar Lok journey',
    },
  },
  {
    id: 'slot-46-deep-search',
    slotNumber: 46,
    category: 'explore',
    label: '#46: गहन वाणी एवं शब्द खोज',
    title: {
      hi: '#46: गहन वाणी एवं शब्द खोज',
      pb: '#46: ਗੂੜ੍ਹ ਬਾਣੀ ਤੇ ਸ਼ਬਦ ਖੋਜ',
      en: '#46: Deep Vani Search',
    },
    targetSlug: 'deep-search',
    targetViews: ['deep-search'],
    description: {
      hi: 'खोज इंजन हेतु विशेष शब्द-कोश, टैग एवं अनुक्रमित पद',
      pb: 'ਖੋਜ ਇੰਜਣ ਲਈ ਵਿਸ਼ੇਸ਼ ਸ਼ਬਦ-ਕੋਸ਼ ਤੇ ਟੈਗ',
      en: 'Additional searchable scripture entries and keyword tags',
    },
  },
  {
    id: 'slot-47-diary',
    slotNumber: 47,
    category: 'explore',
    label: '#47: आत्म-चिंतन निजी डायरी',
    title: {
      hi: '#47: आत्म-चिंतन निजी डायरी',
      pb: '#47: ਆਤਮ-ਚਿੰਤਨ ਨਿੱਜੀ ਡਾਇਰੀ',
      en: '#47: Spiritual Contemplation Diary',
    },
    targetSlug: 'diary',
    targetViews: ['diary'],
    description: {
      hi: 'डायरी हेतु पूर्व-लिखित आत्म-मंथन पृष्ठ, आभार बिंदु व संकल्प',
      pb: 'ਡਾਇਰੀ ਲਈ ਆਤਮ-ਮੰਥਨ ਪ੍ਰਸ਼ਨ, ਸ਼ੁਕਰਾਨਾ ਤੇ ਸੰਕਲਪ',
      en: 'Guided spiritual journal prompts, gratitude templates & notes',
    },
  },
  {
    id: 'slot-48-vani-card-maker',
    slotNumber: 48,
    category: 'studio',
    label: '#48: सतगुरु कबीर वाणी कार्ड मेकर',
    title: {
      hi: '#48: सतगुरु कबीर वाणी कार्ड मेकर',
      pb: '#48: ਸਤਗੁਰੂ ਕਬੀਰ ਬਾਣੀ ਕਾਰਡ ਮੇਕਰ',
      en: '#48: Satguru Kabir Vani Card Maker',
    },
    targetSlug: 'vani-card-maker',
    targetViews: ['vani-card-maker'],
    studyMode: 'no_paste',
    description: {
      hi: 'सुंदर आध्यात्मिक थीम व सौजन्य नाम के साथ पावन संदेश कार्ड डाउनलोड और साझा करें',
      pb: 'ਸੁੰਦਰ ਰੂਹਾਨੀ ਥੀਮ ਤੇ ਆਪਣੇ ਨਾਮ ਨਾਲ ਪਾਵਨ ਸੰਦੇਸ਼ ਕਾਰਡ ਬਣਾਓ ਤੇ ਸਾਂਝਾ ਕਰੋ',
      en: 'Design, download and share spiritual greeting cards with themes and courtesy name',
    },
  },
  {
    id: 'slot-49-auto-correct',
    slotNumber: 49,
    category: 'explore',
    label: '#49: पावन वाणी ऑटो-करेक्ट उपकरण',
    title: {
      hi: '#49: पावन वाणी ऑटो-करेक्ट उपकरण',
      pb: '#49: ਪਾਵਨ ਬਾਣੀ ਆਟੋ-ਕਰੈਕਟ ਉਪਕਰਣ',
      en: '#49: Sacred Text Auto-Correct Tool',
    },
    targetSlug: 'auto-correct',
    targetViews: ['auto-correct'],
    description: {
      hi: 'पावन वाणी के शुद्ध शब्द रूप, वर्तनी नियम व शब्दावली सुधार',
      pb: 'ਪਾਵਨ ਬਾਣੀ ਦੇ ਸ਼ੁੱਧ ਸ਼ਬਦ ਜੋੜ ਤੇ ਨਿਯਮ',
      en: 'Sacred scripture spelling & transliteration normalization rules',
    },
  },
  {
    id: 'slot-50-health-diagnostic',
    slotNumber: 50,
    category: 'explore',
    label: '#50: ऐप सेहत व ऑफ़लाइन निदान',
    title: {
      hi: '#50: ऐप सेहत व ऑफ़लाइन निदान',
      pb: '#50: ਐਪ ਸਿਹਤ ਤੇ ਆਫ਼ਲਾਈਨ ਨਿਦਾਨ',
      en: '#50: App Health & Offline Diagnostics',
    },
    targetSlug: 'health-diagnostic',
    targetViews: ['health-diagnostic'],
    description: {
      hi: 'ऑफ़लाइन डेटा स्थिति, वर्ज़न नोट्स एवं सिस्टम सत्यापन जानकारी',
      pb: 'ਆਫ਼ਲਾਈਨ ਡੇਟਾ ਸਥਿਤੀ ਅਤੇ ਸਿਸਟਮ ਪ੍ਰਮਾਣਿਕਤਾ ਜਾਣਕਾਰੀ',
      en: 'Offline cache notes, release verification & system guidance',
    },
  },
  {
    id: 'slot-51-user-guide',
    slotNumber: 51,
    category: 'policies',
    label: '#51: उपयोगकर्ता मार्गदर्शिका (User Guide)',
    title: {
      hi: '#51: उपयोगकर्ता मार्गदर्शिका',
      pb: '#51: ਉਪਭੋਗਤਾ ਮਾਰਗਦਰਸ਼ਿਕਾ',
      en: '#51: User Guide',
    },
    targetSlug: 'user-guide',
    targetViews: [],
    description: {
      hi: 'ऐप उपयोग विधि, अनुभाग निर्देश एवं त्वरित सहायता बिंदु',
      pb: 'ਐਪ ਵਰਤੋਂ ਵਿਧੀ ਅਤੇ ਸਹਾਇਤਾ ਨਿਰਦੇਸ਼',
      en: 'Step-by-step usage tips & helpful sections for seekers',
    },
  },
  {
    id: 'slot-52-about-us',
    slotNumber: 52,
    category: 'policies',
    label: '#52: हमारे बारे में (About Us)',
    title: {
      hi: '#52: हमारे बारे में',
      pb: '#52: ਸਾਡੇ ਬਾਰੇ',
      en: '#52: About Us',
    },
    targetSlug: 'about-us',
    targetViews: [],
    description: {
      hi: 'साहेब वर्ल्ड मिशन, सेवा परिचय एवं संपादकीय विवरण',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਮਿਸ਼ਨ ਅਤੇ ਸੰਪਾਦਕੀ ਜਾਣ-ਪਛਾਣ',
      en: 'Saheb World mission statement, team & editorial overview',
    },
  },
  {
    id: 'slot-53-disclaimer',
    slotNumber: 53,
    category: 'policies',
    label: '#53: अस्वीकरण (Disclaimer)',
    title: {
      hi: '#53: अस्वीकरण',
      pb: '#53: ਅਸਵੀਕਾਰਤਾ',
      en: '#53: Disclaimer',
    },
    targetSlug: 'disclaimer',
    targetViews: [],
    description: {
      hi: 'ग्रन्थ संदर्भ, ऐतिहासिक मान्यताएं व साधना संबंधी अस्वीकरण सूचना',
      pb: 'ਗ੍ਰੰਥ ਹਵਾਲੇ ਅਤੇ ਸਾਧਨਾ ਸਬੰਧੀ ਅਸਵੀਕਾਰਤਾ ਸੂਚਨਾ',
      en: 'Scriptural sources notice and practice advisory',
    },
  },
  {
    id: 'slot-54-privacy-policy',
    slotNumber: 54,
    category: 'policies',
    label: '#54: गोपनीयता नीति (Privacy Policy)',
    title: {
      hi: '#54: गोपनीयता नीति',
      pb: '#54: ਗੋਪਨੀਯਤਾ ਨੀਤੀ',
      en: '#54: Privacy Policy',
    },
    targetSlug: 'privacy-policy',
    targetViews: [],
    description: {
      hi: 'डेटा निजता, ऑफ़लाइन संग्रहण नीति एवं संपर्क विवरण',
      pb: 'ਡੇਟਾ ਗੋਪਨੀਯਤਾ ਅਤੇ ਲੋਕਲ ਸਟੋਰੇਜ ਨੀਤੀ',
      en: 'Data privacy terms, offline storage notice & contact details',
    },
  },
  {
    id: 'slot-55-nature-wallpaper',
    slotNumber: 55,
    category: 'studio',
    label: '#55: कुदरत वॉलपेपर जनरेटर',
    title: {
      hi: '#55: कुदरत वॉलपेपर जनरेटर',
      pb: '#55: ਕੁਦਰਤ ਵਾਲਪੇਪਰ ਜਨਰੇਟਰ',
      en: '#55: Nature Wallpaper Engine',
    },
    targetSlug: 'nature-wallpaper',
    targetViews: ['nature-wallpaper'],
    studyMode: 'no_paste',
    description: {
      hi: 'इंटरैक्टिव कैनवास जनरेटर टूल (no_paste) — साखी/वाणी व प्रकृति पृष्ठभूमि का सृजन',
      pb: 'ਇੰਟਰਐਕਟਿਵ ਕੈਨਵਸ ਜਨਰੇਟਰ ਟੂਲ (no_paste) — ਸਾਖੀ/ਬਾਣੀ ਤੇ ਕੁਦਰਤੀ ਪਿਛੋਕੜ ਦਾ ਸਿਰਜਣ',
      en: 'Interactive canvas generator tool (no_paste) combining any Sakhi/Vani with nature backgrounds',
    },
  },
  {
    id: 'slot-56-satvik-sankalp',
    slotNumber: 56,
    category: 'studio',
    label: '#56: नशामुक्ति एवं सात्विक संकल्प ट्रैकर',
    title: {
      hi: '#56: नशामुक्ति एवं सात्विक संकल्प ट्रैकर',
      pb: '#56: ਨਸ਼ਾਮੁਕਤੀ ਤੇ ਸਾਤਵਿਕ ਸੰਕਲਪ ਟਰੈਕਰ',
      en: '#56: De-addiction & Satvik Sankalp',
    },
    targetSlug: 'satvik-sankalp',
    targetViews: ['satvik-sankalp'],
    description: {
      hi: 'दैनिक सात्विक संकल्प, नशामुक्ति दिन गणना, मील के पत्थर बैज एवं प्रेरक वाणियाँ',
      pb: 'ਰੋਜ਼ਾਨਾ ਸਾਤਵਿਕ ਸੰਕਲਪ, ਨਸ਼ਾਮੁਕਤੀ ਦਿਨ ਗਿਣਤੀ ਅਤੇ ਪ੍ਰੇਰਕ ਬਾਣੀ',
      en: 'Clean living daily streaks, milestone badges & vows tracker',
    },
  },
  {
    id: 'slot-57-kabir-gyan-quiz',
    slotNumber: 57,
    category: 'knowledge',
    label: '#57: सतगुरु कबीर ज्ञान प्रश्नोत्तरी (प्रमाण-पत्र)',
    title: {
      hi: '#57: सतगुरु कबीर ज्ञान प्रश्नोत्तरी (प्रमाण-पत्र)',
      pb: '#57: ਸਤਗੁਰੂ ਕਬੀਰ ਗਿਆਨ ਪ੍ਰਸ਼ਨੋਤਰੀ (ਪ੍ਰਮਾਣ-ਪੱਤਰ)',
      en: '#57: Satguru Kabir Gyan Quiz (Certificate)',
    },
    targetSlug: 'kabir-gyan-quiz',
    targetViews: ['kabir-gyan-quiz'],
    description: {
      hi: 'सतगुरु कबीर साहेब एवं वंश परंपरा आधारित ६ प्रश्नों की परीक्षा व डिजिटल प्रमाण-पत्र',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਤੇ ਵੰਸ਼ ਪਰੰਪਰਾ ਉੱਤੇ ੬ ਪ੍ਰਸ਼ਨਾਂ ਦੀ ਪ੍ਰੀਖਿਆ ਤੇ ਪ੍ਰਮਾਣ-ਪੱਤਰ',
      en: 'Interactive 6-question Kabir philosophy quiz with digital certificate',
    },
  },
  {
    id: 'slot-58-rehatnama',
    slotNumber: 58,
    category: 'library',
    label: '#58: रहतनामा (50 नियम)',
    title: {
      hi: '#58: रहतनामा (50 नियम)',
      pb: '#58: ਰਹਤਨਾਮਾ (੫੦ ਨਿਯਮ)',
      en: '#58: Rehatnama (50 Rules)',
    },
    targetSlug: 'rehatnama',
    targetViews: ['rehatnama'],
    description: {
      hi: 'कबीर पंथ साधकों के लिए ५० सात्विक, आध्यात्मिक एवं नैतिक रहतनामा नियम (१ से ५०)',
      pb: 'ਕਬੀਰ ਪੰਥ ਸਾਧਕਾਂ ਲਈ ੫੦ ਸਾਤਵਿਕ, ਅਧਿਆਤਮਿਕ ਅਤੇ ਨੈਤਿਕ ਰਹਤਨਾਮਾ ਨਿਯਮ (੧ ਤੋਂ ੫੦)',
      en: '50 foundational spiritual, ethical & Satvik conduct rules of Kabir Panth (1–50)',
    },
  },
  {
    id: 'slot-59-satyanaam-panacea',
    slotNumber: 59,
    category: 'sadhana',
    label: '#59: सत्यनाम महा-औषधि',
    title: {
      hi: '#59: सत्यनाम महा-औषधि',
      pb: '#59: ਸਤਯਨਾਮ ਮਹਾ-ਔਸ਼ਧੀ',
      en: '#59: Satyanaam Panacea',
    },
    targetSlug: 'satyanaam-panacea',
    targetViews: ['satyanaam-panacea'],
    description: {
      hi: 'एक सत्यनाम से सर्व रोग-शोक निवारण एवं आध्यात्मिक महा-औषधि सूत्र',
      pb: 'ਇੱਕ ਸਤਯਨਾਮ ਤੋਂ ਸਰਬ ਰੋਗ-ਸ਼ੋਕ ਨਿਵਾਰਣ ਤੇ ਰੂਹਾਨੀ ਮਹਾ-ਔਸ਼ਧੀ ਸੂਤਰ',
      en: 'Universal spiritual remedy and teachings on the power of Satyanaam',
    },
  },
  {
    id: 'slot-60-teerth-darshan',
    slotNumber: 60,
    category: 'knowledge',
    label: '#60: कबीर पंथिक गृहस्थ संस्कार एवं बाल वाटिका',
    title: {
      hi: '#60: कबीर पंथिक गृहस्थ संस्कार एवं बाल वाटिका',
      pb: '#60: ਕਬੀਰ ਪੰਥਕ ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ ਅਤੇ ਬਾਲ ਬਾਟਿਕਾ',
      en: '#60: Kabir Panthic Sanskars & Baal Vatika',
    },
    targetSlug: 'sanskar-baal-vatika',
    targetViews: ['sanskar-baal-vatika'],
    nativeReaderHandled: true,
    description: {
      hi: 'नामकरण, दीक्षा, विवाह, गृह-प्रवेश, भंडारा-चौका, अंतिम संस्कार विधि तथा बच्चों की बाल कबीर वाटिका',
      pb: 'ਨਾਮਕਰਣ, ਗੁਰੂ ਦੀਖਿਆ, ਵਿਆਹ, ਗ੍ਰਿਹ-ਪ੍ਰਵੇਸ਼, ਭੰਡਾਰਾ-ਚੌਕਾ, ਅੰਤਿਮ ਸੰਸਕਾਰ ਤੇ ਬਾਲ ਕਬੀਰ ਬਾਟਿਕਾ',
      en: 'Household Kabir Panthic rituals with Satguru Sakhis alongside stories and daily vows for children',
    },
  },
];

export const ADMIN_GRANTH_SLOTS: AdminGranthSlotDefinition[] = RAW_ADMIN_GRANTH_SLOTS.map((slot) => {
  const templateType = getTemplateTypeForSlot(slot.slotNumber);
  return {
    ...slot,
    category: getSlotCategory(slot.slotNumber),
    templateType,
    studyMode: templateType === 'no_paste' ? 'no_paste' : slot.studyMode,
  };
});

export const ADMIN_APP_CARD_SLOTS = ADMIN_GRANTH_SLOTS;

export interface JsonValidationResult {
  valid: boolean;
  errorHi?: string;
  errorEn?: string;
  summaryHi?: string;
  summaryEn?: string;
  itemCount?: number;
  parsed?: unknown;
}

export interface SlotStatusInfo {
  slotId: AdminGranthSlotId;
  loaded: boolean;
  itemCount: number;
  updatedAt: number | null;
  byteSize: number;
}

interface StoredSlotEnvelope {
  rawJson: string;
  updatedAt: number;
  itemCount: number;
}

export interface InjectedCardEntry {
  id: string;
  title: LocalizedText;
  lines: LocalizedTextLines;
  context?: LocalizedText;
}

export interface LocalizedTextLines {
  hi: string[];
  pb: string[];
  en: string[];
}

export interface InjectedViewPanelData {
  slot: AdminGranthSlotDefinition;
  status: SlotStatusInfo;
  entries: InjectedCardEntry[];
}

const memoryRawStore = new Map<AdminGranthSlotId, StoredSlotEnvelope>();

function getStorageKey(slotId: AdminGranthSlotId): string {
  return `${STORAGE_KEY_PREFIX}${slotId}`;
}

function openAdminDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutSlot(slotId: AdminGranthSlotId, envelope: StoredSlotEnvelope): Promise<void> {
  const db = await openAdminDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(envelope, slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB failures gracefully
  } finally {
    db.close();
  }
}

async function idbDeleteSlot(slotId: AdminGranthSlotId): Promise<void> {
  const db = await openAdminDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB failures gracefully
  } finally {
    db.close();
  }
}

async function idbClearAllSlots(): Promise<void> {
  const db = await openAdminDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB failures gracefully
  } finally {
    db.close();
  }
}

function syncConsolidatedLocalStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    const consolidated: Record<string, StoredSlotEnvelope> = {};
    // Preserve any existing consolidated entries not yet in memoryRawStore
    const existingRaw = localStorage.getItem(CONSOLIDATED_INJECTED_STORAGE_KEY);
    if (existingRaw) {
      const parsed = JSON.parse(existingRaw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed)) {
          if (v && typeof v === 'object' && 'rawJson' in (v as any)) {
            consolidated[k] = v as StoredSlotEnvelope;
          }
        }
      }
    }
    for (const [k, v] of memoryRawStore.entries()) {
      consolidated[k] = v;
    }
    localStorage.setItem(CONSOLIDATED_INJECTED_STORAGE_KEY, JSON.stringify(consolidated));
  } catch {
    // Gracefully skip if localStorage quota is exceeded; per-slot & IndexedDB remain authoritative
  }
}

function removeSlotFromConsolidatedLocalStorage(slotId: AdminGranthSlotId): void {
  if (typeof window === 'undefined') return;
  try {
    const existingRaw = localStorage.getItem(CONSOLIDATED_INJECTED_STORAGE_KEY);
    if (!existingRaw) return;
    const parsed = JSON.parse(existingRaw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      delete parsed[slotId];
      localStorage.setItem(CONSOLIDATED_INJECTED_STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch {}
}

function dispatchSlotSyncEvents(
  slotId: AdminGranthSlotId | 'all',
  action: 'inject' | 'purge-single' | 'purge' | 'recover' | 'hydrate' | 'firestore-sync',
  itemCount?: number
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(ADMIN_SLOTS_UPDATED_EVENT, {
      detail: { slotId, action, ...(typeof itemCount === 'number' ? { itemCount } : {}) },
    })
  );
  window.dispatchEvent(new Event(SAHEB_DATA_UPDATED_EVENT));
  if (slotId === 'all' || slotId === 'slot-2-sakhi' || slotId === 'slot-13-daily-sakhi') {
    window.dispatchEvent(new CustomEvent('sahebworld:sakhis-updated'));
  }
}

export async function hydrateAdminSlotsFromIndexedDB(): Promise<void> {
  await hydrateSahebMasterStore();
  for (const slot of ADMIN_GRANTH_SLOTS) {
    const rec = getSlotRecord(slot.slotNumber);
    const isCleared = Boolean(rec?.deletedIds?.includes(RAW_CLEARED_TOMBSTONE));
    if (rec && rec.rawJson && rec.rawJson.trim() && !isCleared) {
      memoryRawStore.set(slot.id, {
        rawJson: rec.rawJson,
        updatedAt: rec.updatedAt,
        itemCount: rec.itemCount || 1,
      });
    } else if (rec) {
      memoryRawStore.delete(slot.id);
    }
  }
}

export function refreshAdminSlotStoreFromStorage(): void {
  refreshSahebStoreFromLocalStorage();
  for (const slot of ADMIN_GRANTH_SLOTS) {
    const rec = getSlotRecord(slot.slotNumber);
    const isCleared = Boolean(rec?.deletedIds?.includes(RAW_CLEARED_TOMBSTONE));
    if (rec && rec.rawJson && rec.rawJson.trim() && !isCleared) {
      memoryRawStore.set(slot.id, {
        rawJson: rec.rawJson,
        updatedAt: rec.updatedAt,
        itemCount: rec.itemCount || 1,
      });
    } else {
      memoryRawStore.delete(slot.id);
    }
  }
}

export async function syncAdminSlotsMemoryFromMasterStore(): Promise<void> {
  const envelopesToWrite: Array<{ slotId: AdminGranthSlotId; envelope: StoredSlotEnvelope }> = [];
  const slotsToDelete: AdminGranthSlotId[] = [];
  for (const slot of ADMIN_GRANTH_SLOTS) {
    const rec = getSlotRecord(slot.slotNumber);
    const isCleared = Boolean(rec?.deletedIds?.includes(RAW_CLEARED_TOMBSTONE));
    if (rec && rec.rawJson && rec.rawJson.trim() && !isCleared) {
      const env: StoredSlotEnvelope = {
        rawJson: rec.rawJson,
        updatedAt: rec.updatedAt,
        itemCount: rec.itemCount || 1,
      };
      memoryRawStore.set(slot.id, env);
      envelopesToWrite.push({ slotId: slot.id, envelope: env });
    } else {
      memoryRawStore.delete(slot.id);
      if (rec) slotsToDelete.push(slot.id);
    }
  }

  const dbRef = await openAdminDb();
  if (dbRef) {
    try {
      await new Promise<void>((resolve) => {
        const tx = dbRef.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        for (const item of envelopesToWrite) {
          store.put(item.envelope, item.slotId);
        }
        for (const delId of slotsToDelete) {
          store.delete(delId);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
    } finally {
      dbRef.close();
    }
  }
}

export function initFirestoreSlotsSync() {
  if (typeof window === 'undefined') return;
  try {
    const colRef = query(collection(db, 'saheb_world_public_data'), limit(100));
    onSnapshot(
      colRef,
      (snap) => {
        let changed = false;
        snap.docs.forEach((docSnap) => {
          const docId = docSnap.id;
          const data = docSnap.data();
          if (docId === 'slots') {
            for (const [key, val] of Object.entries(data)) {
              if (val && typeof val === 'object' && 'rawJson' in (val as any)) {
                let envelope = val as StoredSlotEnvelope;
                const slotId = key as AdminGranthSlotId;
                if (slotId === 'slot-1-nitnem') {
                  const mig = migrateNitnemSlotRawJson(envelope.rawJson);
                  if (mig.migrated) {
                    envelope = { ...envelope, rawJson: mig.rawJson };
                  }
                }
                const canonicalId = (resolveCanonicalSlotId(slotId) as AdminGranthSlotId | null) || slotId;
                const unifiedRec = getSlotRecord(canonicalId);
                const existing = memoryRawStore.get(canonicalId);
                const bestExistingTs = Math.max(existing?.updatedAt || 0, unifiedRec?.updatedAt || 0);
                if (bestExistingTs < envelope.updatedAt) {
                  if (!envelope.rawJson || !envelope.rawJson.trim()) {
                    memoryRawStore.delete(canonicalId);
                    try {
                      localStorage.removeItem(getStorageKey(canonicalId));
                      idbDeleteSlot(canonicalId).catch(() => {});
                    } catch {}
                  } else {
                    memoryRawStore.set(canonicalId, envelope);
                    try {
                      localStorage.setItem(getStorageKey(canonicalId), JSON.stringify(envelope));
                      idbPutSlot(canonicalId, envelope).catch(() => {});
                    } catch {}
                  }
                  changed = true;
                }
              }
            }
          } else {
            // Per-slot document (e.g. 'slot-1-nitnem', 'slot-2-sakhi', etc.)
            const rawSlotId = (data.slotId || docId) as AdminGranthSlotId;
            const canonicalId = (resolveCanonicalSlotId(rawSlotId) as AdminGranthSlotId | null) || rawSlotId;
            if (typeof data.rawJson === 'string') {
              let envelope: StoredSlotEnvelope = {
                rawJson: data.rawJson,
                updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
                itemCount: typeof data.itemCount === 'number' ? data.itemCount : 1,
              };
              if (canonicalId === 'slot-1-nitnem' && envelope.rawJson.trim()) {
                const mig = migrateNitnemSlotRawJson(envelope.rawJson);
                if (mig.migrated) {
                  const parsedMig = safeJsonParse(mig.rawJson);
                  const migCount = countParsedItems(parsedMig);
                  if (migCount === 0) {
                    return;
                  }
                  envelope = { ...envelope, rawJson: mig.rawJson, itemCount: migCount };
                }
              }
              const unifiedRec = getSlotRecord(canonicalId);
              const existing = memoryRawStore.get(canonicalId);
              const bestExistingTs = Math.max(existing?.updatedAt || 0, unifiedRec?.updatedAt || 0);
              if (bestExistingTs < envelope.updatedAt) {
                if (!envelope.rawJson || !envelope.rawJson.trim()) {
                  memoryRawStore.delete(canonicalId);
                  try {
                    localStorage.removeItem(getStorageKey(canonicalId));
                    idbDeleteSlot(canonicalId).catch(() => {});
                  } catch {}
                } else {
                  memoryRawStore.set(canonicalId, envelope);
                  try {
                    localStorage.setItem(getStorageKey(canonicalId), JSON.stringify(envelope));
                    idbPutSlot(canonicalId, envelope).catch(() => {});
                  } catch {}
                }
                changed = true;
              }
            }
          }
        });

        if (changed) {
          syncConsolidatedLocalStorage();
          dispatchSlotSyncEvents('all', 'firestore-sync');
        }
      },
      (err) => {
        console.warn('Firestore slots sync snapshot notice:', err);
      }
    );
  } catch (err) {
    console.warn('Failed to initialize Firestore slots listener:', err);
  }
}

if (typeof window !== 'undefined') {
  initFirestoreSlotsSync();
}

function maybeMigrateNitnemEnvelope(slotId: AdminGranthSlotId, env: StoredSlotEnvelope): StoredSlotEnvelope {
  if (slotId !== 'slot-1-nitnem') return env;
  const mig = migrateNitnemSlotRawJson(env.rawJson);
  if (!mig.migrated) return env;
  const migratedEnv: StoredSlotEnvelope = {
    ...env,
    rawJson: mig.rawJson,
  };
  memoryRawStore.set(slotId, migratedEnv);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getStorageKey(slotId), JSON.stringify(migratedEnv));
      syncConsolidatedLocalStorage();
      idbPutSlot(slotId, migratedEnv).catch(() => {});
    } catch {}
  }
  return migratedEnv;
}

function readEnvelope(slotId: AdminGranthSlotId): StoredSlotEnvelope | null {
  const canonicalId = (resolveCanonicalSlotId(slotId) as AdminGranthSlotId | null) || slotId;
  const unifiedRec = getSlotRecord(canonicalId);
  if (unifiedRec) {
    const deletedSet = new Set([...(unifiedRec.deletedIds || []), ...(unifiedRec.deletedKeys || [])]);
    if (deletedSet.has(RAW_CLEARED_TOMBSTONE) || !unifiedRec.rawJson || !unifiedRec.rawJson.trim()) {
      memoryRawStore.delete(canonicalId);
      return null;
    }
    const unifiedEnv: StoredSlotEnvelope = {
      rawJson: unifiedRec.rawJson,
      updatedAt: unifiedRec.updatedAt,
      itemCount: unifiedRec.itemCount || countParsedItems(safeJsonParse(unifiedRec.rawJson)),
    };
    const finalEnv = maybeMigrateNitnemEnvelope(canonicalId, unifiedEnv);
    memoryRawStore.set(canonicalId, finalEnv);
    return finalEnv;
  }

  if (memoryRawStore.has(canonicalId)) {
    const memEnv = memoryRawStore.get(canonicalId)!;
    if (!memEnv.rawJson || !memEnv.rawJson.trim()) {
      memoryRawStore.delete(canonicalId);
      return null;
    }
    return maybeMigrateNitnemEnvelope(canonicalId, memEnv);
  }
  if (typeof window === 'undefined') return null;
  try {
    let raw = localStorage.getItem(getStorageKey(canonicalId));
    if (!raw) {
      const consolidatedRaw = localStorage.getItem(CONSOLIDATED_INJECTED_STORAGE_KEY);
      if (consolidatedRaw) {
        const consolidated = JSON.parse(consolidatedRaw);
        const slotNum = resolveSlotNumber(canonicalId);
        const slotsMap = consolidated?.slots && typeof consolidated.slots === 'object' ? consolidated.slots : consolidated;
        const entry = (slotNum && slotsMap?.[String(slotNum)]) || slotsMap?.[canonicalId];
        if (entry && typeof entry.rawJson === 'string' && entry.rawJson.trim()) {
          raw = JSON.stringify(entry);
        }
      }
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.rawJson === 'string') {
      if (!parsed.rawJson.trim()) return null;
      const envelope: StoredSlotEnvelope = {
        rawJson: parsed.rawJson,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
        itemCount: typeof parsed.itemCount === 'number' ? parsed.itemCount : countParsedItems(JSON.parse(parsed.rawJson)),
      };
      memoryRawStore.set(canonicalId, envelope);
      return maybeMigrateNitnemEnvelope(canonicalId, envelope);
    }
    const itemCount = countParsedItems(parsed);
    const envelope: StoredSlotEnvelope = {
      rawJson: raw,
      updatedAt: Date.now(),
      itemCount,
    };
    memoryRawStore.set(canonicalId, envelope);
    return maybeMigrateNitnemEnvelope(canonicalId, envelope);
  } catch {
    return null;
  }
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function countParsedItems(parsed: unknown): number {
  if (!parsed || typeof parsed !== 'object') return 0;
  if (Array.isArray(parsed)) return parsed.length;
  const obj = parsed as Record<string, unknown>;
  if (Array.isArray(obj.chapters)) return obj.chapters.length;
  if (Array.isArray(obj.sections)) return obj.sections.length;
  if (Array.isArray(obj.verses)) return obj.verses.length;
  if (Array.isArray(obj.items)) return obj.items.length;
  if (Array.isArray(obj.lines)) return 1;
  return Object.keys(obj).length > 0 ? 1 : 0;
}



export function extractNumericOrder(item: unknown, fallbackIdx = 0): number {
  if (!item || typeof item !== 'object') return 100000 + fallbackIdx;
  const obj = item as Record<string, unknown>;
  const directKeys = ['order', 'index', 'sortOrder', 'chapterNumber', 'ang', 'number', 'sequence'];
  for (const key of directKeys) {
    const raw = obj[key];
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return raw;
    }
    if (typeof raw === 'string' && raw.trim()) {
      const normalized = toAsciiDigits(raw).trim();
      const match = normalized.match(/(\d+(?:\.\d+)?)/);
      if (match) {
        const val = Number(match[1]);
        if (Number.isFinite(val) && val < 1000000000) return val;
      }
    }
  }

  // Extract leading number from title/name/heading (e.g. "1. गुरुदेव", "#12", "२. संध्या")
  const titleCandidate = obj.title ?? obj.name ?? obj.heading ?? obj.titleHi;
  let titleStr = '';
  if (typeof titleCandidate === 'string') {
    titleStr = titleCandidate;
  } else if (titleCandidate && typeof titleCandidate === 'object' && !Array.isArray(titleCandidate)) {
    const tObj = titleCandidate as Record<string, unknown>;
    titleStr = String(tObj.hi ?? tObj.pb ?? tObj.en ?? '');
  }
  if (titleStr.trim()) {
    const asciiTitle = toAsciiDigits(titleStr.trim());
    const leadingMatch = asciiTitle.match(/^(?:#|अध्याय|भाग|अंग|क्रम|पृष्ठ|ang|slot|chapter)?\s*(\d+(?:\.\d+)?)/i);
    if (leadingMatch) {
      const val = Number(leadingMatch[1]);
      if (Number.isFinite(val) && val < 1000000000) return val;
    }
  }

  // Avoid treating epoch timestamps (>= 1e11) as item order
  if (typeof obj.id === 'string' && obj.id.trim()) {
    const idAscii = toAsciiDigits(obj.id.trim());
    const idMatch = idAscii.match(/(?:^|[-_])(\d{1,5})(?:$|[-_])/);
    if (idMatch) {
      const val = Number(idMatch[1]);
      if (Number.isFinite(val) && val < 100000) return 50000 + val;
    }
  }

  return 100000 + fallbackIdx;
}

export function sortItemsAscending<T>(items: T[]): T[] {
  return items
    .map((item, idx) => ({ item, idx, order: extractNumericOrder(item, idx) }))
    .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.idx - b.idx))
    .map((entry) => entry.item);
}

function sortSlotPayloadAscending(parsed: unknown): unknown {
  if (Array.isArray(parsed)) {
    return sortItemsAscending(parsed);
  }
  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    const copy = { ...obj };
    if (Array.isArray(copy.chapters)) copy.chapters = sortItemsAscending(copy.chapters);
    if (Array.isArray(copy.sections)) copy.sections = sortItemsAscending(copy.sections);
    if (Array.isArray(copy.verses)) copy.verses = sortItemsAscending(copy.verses);
    if (Array.isArray(copy.items)) copy.items = sortItemsAscending(copy.items);
    return copy;
  }
  return parsed;
}

export async function recoverNitnemSlotData(): Promise<{
  recovered: boolean;
  itemCount: number;
  messageHi: string;
}> {
  const slotId: AdminGranthSlotId = 'slot-1-nitnem';
  try {
    refreshAdminSlotStoreFromStorage();
    await hydrateAdminSlotsFromIndexedDB();
  } catch {}

  const preExistingRaw = getSlotRecord(1)?.rawJson || memoryRawStore.get(slotId)?.rawJson || '';
  const preExistingNonDummy = preExistingRaw
    ? stripDummySlot1Items(extractRawItemsFromJson(preExistingRaw))
    : [];

  // 1. Load unfiltered canonical Nitnem stubs directly from nitnemData.ts (bypassing deletedIds)
  let stubItems: Record<string, unknown>[] = [];
  try {
    const nitnemMod = await import('../data/nitnemData');
    const sections = nitnemMod.NITNEM_SECTION_STUBS || [];
    if (Array.isArray(sections) && sections.length > 0) {
      stubItems = sections.map((sec, idx) => ({
        id: sec.id,
        sectionId: sec.majorCategoryId || 'prabhat-path',
        order: idx + 1,
        chapterNumber: idx + 1,
        title: sec.title,
        subtitle: sec.subtitle,
        verses: sec.verses,
        ...(sec.lifeMessage ? { lifeMessage: sec.lifeMessage } : {}),
        ...(sec.body !== undefined ? { body: sec.body } : {}),
        ...(sec.bodyHi ? { bodyHi: sec.bodyHi } : {}),
        ...(sec.moolVani ? { moolVani: sec.moolVani } : {}),
        ...(sec.content ? { content: sec.content } : {}),
      }));
    }
  } catch {}

  // Build canonical clean list strictly from nitnem_master_index + nitnem_clean (+ part2) & Bandichhod Vandana
  const canonicalBase = deduplicateSlotRawItems(1, stubItems, [BANDICHHOD_VANDANA_RECORD], true);

  // Preserve canonical NITNEM_SECTION_STUBS IDs and truly custom chapters, while discarding obsolete legacy Nitnem IDs
  const canonicalIdSet = new Set(NITNEM_SECTION_STUBS.map((s) => s.id));
  const legacyPrefixRe = /^(?:prabhat|sandhya|gayatri|poonam|poono|laghu-poono|barsait|chalisa|barahmasi|teesa|tisa)[-_]/i;
  const customOnly = preExistingNonDummy.filter((item) => {
    const id = String(item?.id || '').trim();
    if (!id) return false;
    if (canonicalIdSet.has(id)) return true;
    return !legacyPrefixRe.test(id);
  });
  const canonicalCombined = deduplicateSlotRawItems(1, canonicalBase, customOnly, false);
  const cleanedCanonical = stripDummySlot1Items(canonicalCombined);

  if (cleanedCanonical.length === 0) {
    return {
      recovered: false,
      itemCount: 0,
      messageHi: 'स्लॉट #1 नितनेम गुटका साहेब का प्रमाणिक डेटा लोड नहीं हो सका।',
    };
  }

  try {
    const rawCandidate = JSON.stringify(cleanedCanonical, null, 2);
    const mig = migrateNitnemSlotRawJson(rawCandidate);
    const normalizedJson = mig.migrated ? mig.rawJson : rawCandidate;
    const sorted = sortSlotPayloadAscending(JSON.parse(normalizedJson));
    const sortedJson = JSON.stringify(sorted, null, 2);
    const finalCount = countParsedItems(sorted);
    const updatedEnv: StoredSlotEnvelope = {
      rawJson: sortedJson,
      updatedAt: Date.now(),
      itemCount: finalCount,
    };

    await resetSlotToCanonicalPayload(1, sortedJson, finalCount);
    memoryRawStore.set(slotId, updatedEnv);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(getStorageKey(slotId), JSON.stringify(updatedEnv));
        syncConsolidatedLocalStorage();
      } catch {}
    }
    await idbPutSlot(slotId, updatedEnv);

    if (sortedJson.length <= 200_000) {
      const slotsDocRef = doc(db, 'saheb_world_public_data', 'slots');
      syncPromiseWithTimeout(
        setDoc(slotsDocRef, { [slotId]: updatedEnv, updatedAt: Date.now() }, { merge: true }),
        1800
      ).catch(() => {});
    }

    dispatchSlotSyncEvents(slotId, 'recover', finalCount);
    return {
      recovered: true,
      itemCount: finalCount,
      messageHi: `✓ नितनेम गुटका साहेब के सभी ${finalCount} प्रमाणिक पाठ (बंदीछोड़ वंदना व ६७ अध्याय) सफलतापूर्वक रीसेट व रिकवर किए गए!`,
    };
  } catch {
    return {
      recovered: false,
      itemCount: cleanedCanonical.length,
      messageHi: 'नितनेम डेटा रिकवरी के दौरान तकनीकी समस्या आई।',
    };
  }
}

export function validateAdminSlotJson(rawText: string): JsonValidationResult {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      errorHi: 'कृपया पहले JSON डेटा पेस्ट करें।',
      errorEn: 'Please paste JSON data before injecting.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const posMatch = rawMsg.match(/position\s+(\d+)/i) || rawMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    let hintHi = 'कोमा (,), डबल कोट्स ("") या ब्रैकेट ({ } / [ ]) की सिंटैक्स जाँचें।';
    if (posMatch && posMatch[1] && posMatch[2]) {
      hintHi = `पंक्ति ${posMatch[1]}, स्तंभ ${posMatch[2]} के पास कोमा/कोट्स/ब्रैकेट त्रुटि है।`;
    } else if (posMatch && posMatch[1]) {
      const pos = Number(posMatch[1]);
      const snippet = trimmed.slice(0, pos);
      const lineNum = snippet.split('\n').length;
      const colNum = pos - snippet.lastIndexOf('\n');
      hintHi = `पंक्ति ${lineNum}, स्तंभ ${colNum} के पास सिंटैक्स त्रुटि है (कोमा या ब्रैकेट जाँचें)।`;
    }
    return {
      valid: false,
      errorHi: `JSON सिंटैक्स त्रुटि: ${hintHi}`,
      errorEn: `JSON Syntax Error: ${rawMsg}`,
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      valid: false,
      errorHi: 'JSON केवल ऑब्जेक्ट `{ ... }` अथवा सूची `[ ... ]` के रूप में होना चाहिए।',
      errorEn: 'Root JSON value must be an Object `{ ... }` or Array `[ ... ]`.',
    };
  }

  if (Array.isArray(parsed) && parsed.length === 0) {
    return {
      valid: false,
      errorHi: 'रिक्त सूची `[]` इंजेक्ट नहीं की जा सकती। कम से कम १ अध्याय या पद जोड़ें।',
      errorEn: 'Cannot inject an empty array `[]`. Provide at least one chapter or item.',
    };
  }

  if (!Array.isArray(parsed) && Object.keys(parsed as Record<string, unknown>).length === 0) {
    return {
      valid: false,
      errorHi: 'रिक्त ऑब्जेक्ट `{}` इंजेक्ट नहीं किया जा सकता। कृपया वैध डेटा भरें।',
      errorEn: 'Cannot inject an empty object `{}`. Provide valid fields.',
    };
  }

  const itemCount = countParsedItems(parsed);
  if (itemCount === 0) {
    return {
      valid: false,
      errorHi: 'JSON संरचना में कोई पठनीय अध्याय, पंक्ति या प्रविष्टि नहीं मिली।',
      errorEn: 'No readable chapters, lines, or entries detected in the JSON structure.',
    };
  }

  return {
    valid: true,
    itemCount,
    parsed,
    summaryHi: `✓ वैध JSON संरचना सत्यापित (${itemCount} इकाई/प्रविष्टि लोड होने के लिए तैयार)`,
    summaryEn: `Valid JSON verified (${itemCount} item(s)/chapter(s) ready to inject)`,
  };
}

export function getSlotRawJson(slotId: AdminGranthSlotId): string {
  return readEnvelope(slotId)?.rawJson || '';
}

export function getSlotParsedData(slotId: AdminGranthSlotId): unknown | null {
  const env = readEnvelope(slotId);
  if (!env?.rawJson) return null;
  try {
    return JSON.parse(env.rawJson);
  } catch {
    return null;
  }
}

export function getSlotStatus(slotId: AdminGranthSlotId): SlotStatusInfo {
  const env = readEnvelope(slotId);
  if (!env || !env.rawJson) {
    return {
      slotId,
      loaded: false,
      itemCount: 0,
      updatedAt: null,
      byteSize: 0,
    };
  }
  return {
    slotId,
    loaded: true,
    itemCount: env.itemCount || 1,
    updatedAt: env.updatedAt,
    byteSize: env.rawJson.length,
  };
}

export function getAllSlotStatuses(): Record<AdminGranthSlotId, SlotStatusInfo> {
  const result = {} as Record<AdminGranthSlotId, SlotStatusInfo>;
  for (const slot of ADMIN_GRANTH_SLOTS) {
    result[slot.id] = getSlotStatus(slot.id);
  }
  return result;
}

export function getSlotIdForGranthSlug(slug: string): AdminGranthSlotId | null {
  const matched = ADMIN_GRANTH_SLOTS.find((s) => s.targetSlug === slug);
  return matched ? matched.id : null;
}

export function getSampleJsonForSlot(slotId: AdminGranthSlotId): string {
  const slot = ADMIN_GRANTH_SLOTS.find((s) => s.id === slotId);
  if (slot?.sampleJson) return slot.sampleJson;

  if (slotId === 'slot-60-teerth-darshan') {
    return JSON.stringify(
      [
        {
          id: 'sanskar-custom-1',
          subType: 'sanskar',
          order: 7,
          title: {
            hi: '७. पावन संत-आगमन व गृह-सत्संग संस्कार',
            pb: '੭. ਪਾਵਨ ਸੰਤ-ਆਗਮਨ ਅਤੇ ਗ੍ਰਿਹ-ਸਤਿਸੰਗ ਸੰਸਕਾਰ',
            en: '7. Sacred Saint Welcome & Home Satsang',
          },
          ritualSteps: {
            hi: ['संत-महात्माओं के आगमन पर विनम्र दंडवत व आसन अर्पण।'],
            pb: ['ਸੰਤ-ਮਹਾਤਮਾਵਾਂ ਦੇ ਆਗਮਨ ਉੱਤੇ ਨਿਮਰ ਪ੍ਰਣਾਮ ਅਤੇ ਆਸਣ ਅਰਪਣ।'],
            en: ['Humble greeting and offering a clean seat to visiting saints.'],
          },
          doha: {
            hi: ['संत मिलन को चालिये, तज माया अभिमान।', 'ज्यों ज्यों पग आगे धरै, कोटिन यज्ञ समान॥'],
            pb: ['ਸੰਤ ਮਿਲਨ ਕੋ ਚਾਲੀਏ, ਤਜ ਮਾਇਆ ਅਭਿਮਾਨ।', 'ਜਿਉਂ ਜਿਉਂ ਪਗ ਆਗੇ ਧਰੈ, ਕੋਟਿਨ ਯੱਗ ਸਮਾਨ॥'],
            en: ['Walk humbly to meet saints discarding pride; every step equals countless sacred deeds.'],
          },
          meaning: {
            hi: 'संत समागम घर में आध्यात्मिक शांति और सत्य आचरण स्थापित करता है।',
            pb: 'ਸੰਤ ਸਮਾਗਮ ਘਰ ਵਿੱਚ ਸ਼ਾਂਤੀ ਅਤੇ ਸੱਚਾ ਆਚਰਣ ਸਥਾਪਿਤ ਕਰਦਾ ਹੈ।',
            en: 'Satsang brings peace and virtuous discipline into the home.',
          },
        },
        {
          id: 'baal-custom-1',
          subType: 'baal_vatika',
          order: 4,
          ageGroup: '५–१२ वर्ष',
          title: {
            hi: 'बाल कथा ४: सत्य बोलने का साहस',
            pb: 'ਬਾਲ ਕਥਾ ੪: ਸੱਚ ਬੋਲਣ ਦਾ ਸਾਹਸ',
            en: '4. Story: Courage to Speak Truth',
          },
          sakhi: {
            hi: ['साँच बराबर तप नहीं, झूठ बराबर पाप।', 'जाके हिरदै साँच है, ताके हिरदै आप॥'],
            pb: ['ਸਾਂਚ ਬਰਾਬਰ ਤਪ ਨਹੀਂ, ਝੂਠ ਬਰਾਬਰ ਪਾਪ।', 'ਜਾਕੇ ਹਿਰਦੈ ਸਾਂਚ ਹੈ, ਤਾਕੇ ਹਿਰਦੈ ਆਪ॥'],
            en: ['No austerity equals truth; Satguru abides inside a truthful heart.'],
          },
          katha: {
            hi: 'सत्य बोलने वाले बालक पर सभी विश्वास करते हैं और मन सदा निर्भय रहता है।',
            pb: 'ਸੱਚ ਬੋਲਣ ਵਾਲੇ ਬਾਲਕ ਉੱਤੇ ਸਭ ਭਰੋਸਾ ਕਰਦੇ ਹਨ ਅਤੇ ਮਨ ਸਦਾ ਨਿਡਰ ਰਹਿੰਦਾ ਹੈ।',
            en: 'A truthful child earns everyone’s trust and enjoys a fearless heart.',
          },
          balSankalp: {
            hi: 'आज मैं हर परिस्थिति में बिना डरे सच बोलूँगा।',
            pb: 'ਅੱਜ ਮੈਂ ਹਰ ਹਾਲਤ ਵਿੱਚ ਨਿਡਰ ਹੋ ਕੇ ਸੱਚ ਬੋਲਾਂਗਾ।',
            en: 'Today I will always speak the truth without fear.',
          },
        },
      ],
      null,
      2
    );
  }

  if (slotId.startsWith('slot-sggs-') || slotId === 'slot-8-sggs') {
    const chNum = slotId.startsWith('slot-sggs-') ? Number(slotId.replace('slot-sggs-', '')) : 1;
    const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === chNum) || SGGS_21_CHAPTERS[0];
    return JSON.stringify(
      [
        {
          ang: chMeta.angStart,
          title: {
            hi: `${chMeta.title.hi} • पावन शब्द १`,
            pb: `${chMeta.title.pb} • ਪਾਵਨ ਸ਼ਬਦ ੧`,
            en: `${chMeta.title.en} • Sacred Shabad 1`,
          },
          moolGurmukhi: [
            'ਸਤਿਗੁਰੁ ਖੋਜਹੁ ਮਨ ਮੇਰੇ ॥',
            'ਸਚੁ ਨਾਮੁ ਵਸੈ ਹਿਰਦੇ ਤੇਰੇ ॥',
          ],
          moolDevanagari: [
            'सतगुरु खोजहु मन मेरे ॥',
            'सच नामु वसै हिरदे तेरे ॥',
          ],
          moolRoman: [
            'Satguru khojahu man mere ||',
            'Sach naamu vasai hirde tere ||',
          ],
          shabdarth: [
            {
              word: 'सतगुरु / ਸਤਿਗੁਰੁ',
              meaning: {
                hi: 'सत्य का बोध कराने वाले समर्थ सतगुरु साहेब',
                pb: 'ਸੱਚ ਦਾ ਬੋਧ ਕਰਾਉਣ ਵਾਲੇ ਸਮਰੱਥ ਸਤਗੁਰੂ ਸਾਹੇਬ',
                en: 'The Enlightened Master revealing Eternal Truth',
              },
            },
            {
              word: 'सत्यनाम / ਸਚੁ ਨਾਮੁ',
              meaning: {
                hi: 'निह-अक्षर अविनाशी सत्यनाम',
                pb: 'ਨਿਹਿ-ਅਕਸ਼ਰ ਅਵਿਨਾਸ਼ੀ ਸਤਯਨਾਮ',
                en: 'The Imperishable One Satyanaam',
              },
            },
          ],
          bhavarth: {
            hi: 'सतगुरु कबीर साहेब फरमाते हैं कि हमें अपने अंतर्मन में सतगुरु के सत्य ज्ञान को खोजना चाहिए, जिससे हृदय में अविनाशी सत्यनाम सदा के लिए विराजमान हो जाए।',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਸਾਨੂੰ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਸਤਗੁਰੂ ਦੇ ਸੱਚੇ ਗਿਆਨ ਨੂੰ ਖੋਜਣਾ ਚਾਹੀਦਾ ਹੈ, ਜਿਸ ਨਾਲ ਅਵਿਨਾਸ਼ੀ ਸਤਯਨਾਮ ਸਦਾ ਲਈ ਵਸ ਜਾਵੇ।',
            en: 'Satguru Kabir Saheb reveals that we should seek the true wisdom of the Satguru within our own hearts so the imperishable Satyanaam abides forever.',
          },
          chintan: {
            hi: 'क्या हम बाहरी भटकाव छोड़कर अपने अंतःकरण में सत्यनाम का सुमिरन कर रहे हैं?',
            pb: 'ਕੀ ਅਸੀਂ ਬਾਹਰੀ ਭਟਕਣਾ ਛੱਡ ਕੇ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰ ਰਹੇ ਹਾਂ?',
            en: 'Are we turning inward beyond outward distractions to remember Satyanaam?',
          },
          acharana: {
            hi: 'आज हम अपनी वाणी में विनम्रता रखें और दिन भर सत्यनाम स्मरण के साथ अपने कर्तव्य निभाएं।',
            pb: 'ਅੱਜ ਅਸੀਂ ਆਪਣੀ ਬਾਣੀ ਵਿੱਚ ਨਿਮਰਤਾ ਰੱਖੀਏ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਨਾਲ ਆਪਣੇ ਫ਼ਰਜ਼ ਨਿਭਾਈਏ।',
            en: 'Let us speak with humility today and carry out our duties in steady remembrance of Satyanaam.',
          },
          samarpan: {
            hi: 'हे सतगुरु कबीर साहेब! हमारे हृदय में सदा सत्यनाम की पावन ज्योति प्रज्वलित रखें।',
            pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਸਦਾ ਸਤਯਨਾਮ ਦੀ ਪਾਵਨ ਜੋਤਿ ਜਗਦੀ ਰੱਖੋ।',
            en: 'O Satguru Kabir Saheb! Keep the sacred light of Satyanaam glowing within our hearts.',
          },
        },
      ],
      null,
      2
    );
  }

  if (slotId === 'slot-6-ulatbaasi') {
    return JSON.stringify(
      [
        {
          id: 'ub-251',
          number: 251,
          realm: 'kautuhal',
          title: {
            hi: '251. उलटे कुएँ में अनहद बाजा',
            pb: '251. ਉਲਟੇ ਖੂਹ ਵਿੱਚ ਅਨਹਦ ਵਾਜਾ',
            en: '251. Unstruck Melody in the Inverted Well',
          },
          verse: {
            hi: 'गगन मंडल में ऊँधा कुआँ, तहाँ अमृत का बासा।\nसगुरा होइ सो भरि भरि पीवै, निगुरा जाय पियासा॥',
            pb: 'ਗਗਨ ਮੰਡਲ ਮੇਂ ਊਂਧਾ ਕੂਆ, ਤਹਾਂ ਅੰਮ੍ਰਿਤ ਕਾ ਬਾਸਾ।\nਸਗੁਰਾ ਹੋਇ ਸੋ ਭਰਿ ਭਰਿ ਪੀਵੈ, ਨਿਗੁਰਾ ਜਾਯ ਪਿਆਸਾ॥',
            en: 'Gagan mandal mein oondha kuaan, tahaan amrit ka baasa |\nSagura hoi so bhari bhari peevai, nigura jaay piyaasa ||',
          },
          outwardImagery: {
            hi: 'आकाश में उल्टा कुआँ लटका होना और उसमें पानी भरा होना बाहरी जगत में असंभव प्रतीत होता है।',
            pb: 'ਅਕਾਸ਼ ਵਿੱਚ ਉਲਟਾ ਖੂਹ ਲਟਕਿਆ ਹੋਣਾ ਬਾਹਰੀ ਦੁਨੀਆ ਵਿੱਚ ਅਸੰਭਵ ਜਾਪਦਾ ਹੈ।',
            en: 'An inverted well suspended in the sky brimming with water appears impossible outwardly.',
          },
          inwardEssence: {
            hi: 'मनुष्य के मस्तक के ऊपर सहस्रदल कमल ही गगन मंडल का उल्टा कुआँ है। जब हम मन और इंद्रियों को अंतर्मुखी करते हैं, तो हमें एक सत्यनाम के अमृत का अनुभव होता है।',
            pb: 'ਮਨੁੱਖ ਦੇ ਮਸਤਕ ਉੱਤੇ ਸਹਸ੍ਰਦਲ ਕਮਲ ਹੀ ਗਗਨ ਮੰਡਲ ਦਾ ਉਲਟਾ ਖੂਹ ਹੈ। ਜਦੋਂ ਅਸੀਂ ਅੰਤਰਮੁਖੀ ਹੁੰਦੇ ਹਾਂ, ਸਾਨੂੰ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਅੰਮ੍ਰਿਤ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ।',
            en: 'The crown center is the inverted sky-well; when we turn awareness inward, we drink the nectar of the One Satyanaam.',
          },
          practicalSadhana: {
            hi: 'हम प्रतिदिन प्रभात व संध्या में शांत बैठकर अपनी सुरति को भृकुटि से ऊपर एकाग्र करें और श्वास-श्वास में सत्यनाम का सुमिरन करें।',
            pb: 'ਅਸੀਂ ਰੋਜ਼ਾਨਾ ਸ਼ਾਂਤ ਬੈਠ ਕੇ ਆਪਣੀ ਸੁਰਤ ਨੂੰ ਭ੍ਰਿਕੁਟੀ ਤੋਂ ਉੱਪਰ ਇਕਾਗਰ ਕਰੀਏ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
            en: 'Let us sit quietly daily, focus awareness at the inner crown, and abide in steady remembrance of Satyanaam.',
          },
        },
      ],
      null,
      2
    );
  }

  if (slotId === 'slot-2-sakhi') {
    return JSON.stringify(
      [
        {
          id: 'sakhi-ang1-custom-1',
          sectionId: 'ang-1',
          type: 'sakhi',
          title: '१. गुरुदेव को अंग • पावन साखी',
          lines: [
            '🌹।। सत्यनाम ।।🌹',
            'सतगुरु की महिमा अनंत, अनंत किया उपगार ।',
            'लोचन अनंत उघाड़िया, अनंत दिखावणहार ॥',
            '।। साहेब बंदगी साहेब।।🙏',
          ],
          shabdarth: [
            {
              word: 'सतगुरु',
              meaning: {
                hi: 'सत्य का बोध कराने वाले समर्थ सतगुरु साहेब',
                pb: 'ਸੱਚ ਦਾ ਬੋਧ ਕਰਾਉਣ ਵਾਲੇ ਸਮਰੱਥ ਸਤਗੁਰੂ ਸਾਹੇਬ',
                en: 'The True Spiritual Master revealing Eternal Truth',
              },
            },
            {
              word: 'उपगार',
              meaning: {
                hi: 'निःस्वार्थ आध्यात्मिक उपकार और करुणा',
                pb: 'ਨਿਸਵਾਰਥ ਰੂਹਾਨੀ ਉਪਕਾਰ ਅਤੇ ਕਿਰਪਾ',
                en: 'Boundless selfless grace and spiritual upliftment',
              },
            },
          ],
          bhavarth:
            'सतगुरु साहेब की महिमा अपार है, उन्होंने हम पर अनंत उपकार किए हैं। उन्होंने हमारे भीतर के ज्ञान-नेत्र खोल दिए, जिससे हमें अविनाशी सत्यनाम का दर्शन प्राप्त हुआ।',
          contemplation:
            'क्या हम प्रतिदिन कृतज्ञता के साथ सतगुरु साहेब के ज्ञान और विवेक को अपने जीवन में उतार रहे हैं?',
          practicalApplication:
            'आज हम अहंकार छोड़कर विनम्रता से सबका सम्मान करें और शांत चित्त से सत्यनाम का सुमिरन करें।',
          samarpanPrayer:
            'हे सतगुरु कबीर साहेब! हमारे अंतःकरण के ज्ञान-चक्षु सदा जागृत रखें और हमें अपने पावन सत्यनाम की शरण में रखें।',
          englishTranslation:
            'Infinite is the glory of Satguru Saheb, and boundless is His grace. He opened our inner eye of wisdom and revealed the eternal Satyanaam.',
        },
      ],
      null,
      2
    );
  }

  if (slotId === 'slot-3-bijak') {
    return JSON.stringify(
      [
        {
          id: 'bijak-custom-ramaini-1',
          sectionId: 'bijak-sec-1',
          type: 'ramaini',
          title: '१. रमैनी (८४ पद्य) • बीजक पावन वाणी',
          lines: [
            '🌹।। सत्यनाम ।।🌹',
            'अंतर ज्योति शब्द प्रकासा, दुरमति दूरि भया भ्रम नासा ।',
            'कहैं कबीर सुनो भाई साधो, सतगुरु चरण गहौ आराधो ॥',
            '।। साहेब बंदगी साहेब।।🙏',
          ],
          shabdarth: [
            {
              word: 'अंतर ज्योति',
              meaning: {
                hi: 'हृदय के भीतर प्रकाशित आत्म-ज्ञान का दिव्य प्रकाश',
                pb: 'ਹਿਰਦੇ ਅੰਦਰ ਪ੍ਰਕਾਸ਼ਿਤ ਆਤਮ-ਗਿਆਨ ਦੀ ਦਿਵਯ ਜੋਤਿ',
                en: 'The divine inner light of spiritual awakening',
              },
            },
            {
              word: 'सत्यनाम',
              meaning: {
                hi: 'आदि-अनादि अविनाशी परमात्मा का सारनाम',
                pb: 'ਆਦਿ-ਅਨਾਦਿ ਅਵਿਨਾਸ਼ੀ ਪਰਮਾਤਮਾ ਦਾ ਸਾਰਨਾਮ',
                en: 'The imperishable Primordial True Name',
              },
            },
          ],
          bhavarth:
            'सतगुरु कबीर साहेब हमें समझाते हैं कि जब हृदय में सत्यनाम का दिव्य शब्द प्रकाशित होता है, तब अज्ञान और भ्रम मिट जाते हैं। हमें निष्कपट भाव से सतगुरु साहेब के चरणों की शरण ग्रहण करनी चाहिए।',
          contemplation:
            'क्या हम बाहरी आडंबरों को छोड़कर अपने अंतर्मन में सत्यनाम के प्रकाश का अनुभव कर रहे हैं?',
          practicalApplication:
            'आज हम शांत मन से कुछ समय आत्म-चिंतन करें और प्रत्येक व्यवहार में सत्य व विनम्रता का पालन करें।',
          samarpanPrayer:
            'हे सतगुरु कबीर साहेब! हमारे अंतःकरण से समस्त भ्रम दूर कर हमें अपने सत्यनाम में सदा अटल रखें।',
          englishTranslation:
            'When the inner light of the True Word shines, delusion vanishes. Satguru Kabir Saheb counsels us to hold firmly to the shelter of the True Master and abide in Satyanaam.',
        },
      ],
      null,
      2
    );
  }

  if (slotId === 'slot-5-kabir-sagar') {
    return JSON.stringify(
      [
        {
          id: 'ks-custom-gyan-1',
          sectionId: 'ks-bodh-1',
          type: 'katha',
          title: '१. ज्ञान सागर • सृष्टि एवं हंस परिचय संवाद',
          prasangPrishthabhumi:
            'काशी में एक जिज्ञासु साधक सतगुरु कबीर साहेब के चरणों में बैठकर आत्मा के मूल स्वरूप और शांति के मार्ग के विषय में विनम्र प्रश्न पूछते हैं।',
          dialogues: [
            {
              role: 'seeker',
              speaker: {
                hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
                pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
                en: 'Dhani Dharmadas Saheb (Seeker)',
              },
              text: {
                hi: 'हे दयालु सतगुरु साहेब! यह जीव अनेक लोकों व कर्मों के बंधन में भटकता रहता है। हमें अपने निजस्वरूप और परम शांति के आधार का बोध कराइए।',
                pb: 'ਹੇ ਦਿਆਲੂ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਇਹ ਜੀਵ ਅਨੇਕ ਬੰਧਨਾਂ ਵਿੱਚ ਭਟਕਦਾ ਹੈ। ਸਾਨੂੰ ਆਪਣੇ ਨਿਜ-ਸਰੂਪ ਦਾ ਬੋਧ ਕਰਾਓ।',
                en: 'O Compassionate Satguru Saheb! The soul wanders amidst worldly bonds. Kindly reveal our true origin and the pillar of supreme peace.',
              },
            },
            {
              role: 'satguru',
              speaker: {
                hi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)',
                pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਸਤਗੁਰੂ ਬਾਣੀ)',
                en: 'Satguru Kabir Saheb (Satguru Vani)',
              },
              text: {
                hi: 'हे धर्मदास! यह जीव स्वयं अविनाशी सत्यपुरुष का अंश है। जब हम बाहरी भटकाव छोड़कर एक सत्यनाम का सुमिरन करते हैं, तो हमारा हृदय अमरलोक की शांति से जुड़ जाता है।',
                pb: 'ਹੇ ਧਰਮਦਾਸ! ਇਹ ਜੀਵ ਅਵਿਨਾਸ਼ੀ ਸਤਯਪੁਰੁਸ਼ ਦਾ ਅੰਸ਼ ਹੈ। ਜਦੋਂ ਅਸੀਂ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰਦੇ ਹਾਂ, ਤਾਂ ਹਿਰਦੇ ਵਿੱਚ ਸੱਚੀ ਸ਼ਾਂਤੀ ਪ੍ਰਗਟ ਹੁੰਦੀ ਹੈ।',
                en: 'O Dharmadas! The soul is an eternal ray of Satyapurush. When we turn inward and meditate on the One Satyanaam, our heart awakens to lasting peace.',
              },
              embeddedVerse: {
                hi: [
                  '🌹।। सत्यनाम ।।🌹',
                  'पाणी ही तै हिम भया, हिम ह्वै गया बिलाय ।',
                  'जो कुछ था सोई भया, अब कछु कहा न जाय ॥',
                  '।। साहेब बंदगी साहेब।।🙏',
                ],
                pb: [
                  '🌹।। ਸਤਯਨਾਮ ।।🌹',
                  'ਪਾਣੀ ਹੀ ਤੈ ਹਿਮ ਭਇਆ, ਹਿਮ ਹ੍ਵੈ ਗਇਆ ਬਿਲਾਇ ।',
                  'ਜੋ ਕੁਛ ਥਾ ਸੋਈ ਭਇਆ, ਅਬ ਕਛੁ ਕਹਾ ਨ ਜਾਇ ॥',
                  '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ।।🙏',
                ],
                en: [
                  'Water turns into ice, and ice melts back into water;',
                  'What originally was, remains forever—beyond all words to express.',
                ],
              },
            },
          ],
          saralBhavarth:
            'जैसे बर्फ वास्तव में पानी ही है और पिघलकर पुनः पानी बन जाती है, वैसे ही हमारी आत्मा सत्यपुरुष का ही शुद्ध स्वरूप है। एक सत्यनाम के स्मरण से हमारा सारा भेद मिट जाता है।',
          deepInsight:
            'व्यावहारिक दृष्टांत: जैसे समुद्र की एक बूँद समुद्र से अलग दिखते हुए भी जल ही है, उसी प्रकार जब हम अपने अहंकार को विसर्जित कर प्रेम और दया अपनाते हैं, तब हमें सर्वत्र एक ही सत्य का दर्शन होता है।',
          dailyDiscipline: {
            title: 'हमारा आज का संकल्प',
            actionStep:
              'आज हम किसी से भी कठोर वचन नहीं बोलेंगे और प्रातः-सायं १५ मिनट शांत बैठकर सत्यनाम का सुमिरन करेंगे।',
          },
          englishTranslation:
            'Just as ice melts back into water, the individual soul realizes its eternal unity with Satyapurush through loving remembrance of Satyanaam.',
        },
      ],
      null,
      2
    );
  }

  if (slotId === 'slot-1-nitnem') {
    return JSON.stringify(
      [
        {
          id: 'prabhat-1',
          title: '१. आरंभ वंदना (प्रभात पाठ)',
          lines: [
            'सत्यनाम सतगुरु कबीर साहेब, आदि अनादि अनंत ।',
            'बंदगी साहेब पद कमल, मिटे सकल भव फंद ॥',
          ],
          context: 'प्रभात वेला में सतगुरु कबीर साहेब एवं सत्यनाम की मंगल वंदना।',
        },
      ],
      null,
      2
    );
  }

  if (slot?.category === 'sadhana') {
    return JSON.stringify(
      [
        {
          title: `${slot.title.hi.replace(/^#\d+:\s*/, '')} — विशेष साधना सूत्र`,
          lines: [
            'श्वास-श्वास में सत्यनाम का अविरल सुमिरन करें।',
            'मन को शांत कर सतगुरु कबीर साहेब के चरणों में ध्यान लगाएं।',
          ],
          context: 'दैनिक साधना, सिमरन एवं आत्मिक स्थिरता हेतु पावन निर्देश।',
        },
      ],
      null,
      2
    );
  }

  if (slot?.category === 'knowledge') {
    return JSON.stringify(
      [
        {
          title: `${slot.title.hi.replace(/^#\d+:\s*/, '')} — पावन प्रविष्टि`,
          lines: [
            'सतगुरु कबीर साहेब ने सत्यनाम के सारशब्द द्वारा जीव का मार्गदर्शन किया।',
            'सच्चे विवेक व अभ्यास से जीवन में परम शांति प्राप्त होती है।',
          ],
          context: 'आध्यात्मिक बोध, इतिहास एवं स्वाध्याय चिंतन हेतु प्रमाणिक विवरण।',
        },
      ],
      null,
      2
    );
  }

  if (slot?.category === 'explore' || slot?.category === 'policies' || slot?.category === 'studio') {
    return JSON.stringify(
      [
        {
          title: `${slot.title.hi.replace(/^#\d+:\s*/, '')} — अद्यतन जानकारी`,
          lines: [
            'सत्यनाम महामंत्र के स्मरण से समस्त लोकों व तीर्थों का पुण्य प्राप्त होता है।',
            'अतिरिक्त निर्देश एवं अद्यतन सूचना प्रविष्टि।',
          ],
          context: 'अतिरिक्त विवरण, मार्गदर्शिका एवं नीतियों हेतु प्रमाणिक सूचना।',
        },
      ],
      null,
      2
    );
  }

  return JSON.stringify(
    [
      {
        title: 'अध्याय १',
        lines: [
          'सत्यनाम सुमिरन करो, तजो सकल भ्रम जाल ।',
          'सतगुरु कबीर साहेब चरण गहि, छूटे जम जंजाल ॥',
        ],
        context: 'सतगुरु की कृपा और सत्यनाम के सुमिरन से समस्त भ्रम व भव-बंधन समाप्त हो जाते हैं।',
      },
    ],
    null,
    2
  );
}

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

function isPerDocOnlySlot(slotId: AdminGranthSlotId): boolean {
  return slotId.startsWith('slot-sggs-');
}

export async function injectSlotJson(
  slotId: AdminGranthSlotId,
  rawJson: string
): Promise<{ ok: boolean; errorHi?: string; errorEn?: string; itemCount?: number; offlineSaved?: boolean }> {
  const canonicalId = (resolveCanonicalSlotId(slotId) as AdminGranthSlotId | null) || slotId;
  const validation = validateAdminSlotJson(rawJson);
  if (!validation.valid) {
    return {
      ok: false,
      errorHi: validation.errorHi,
      errorEn: validation.errorEn,
    };
  }

  let normalizedRaw = sanitizeRawPayloadTags(rawJson.trim());
  try {
    let parsedObj = JSON.parse(normalizedRaw);
    if (canonicalId === 'slot-21-damakheda-index' && Array.isArray(parsedObj)) {
      const sanitizeOfflineMediaEntry = (entry: any) => {
        if (!entry || typeof entry !== 'object') return entry;
        const rawUrl = String(entry.imageUrl || entry.image || '').trim();
        if (rawUrl && /cloudinary\.com/i.test(rawUrl)) {
          return {
            ...entry,
            imageUrl: mapCloudinaryToLocalAsset(rawUrl),
          };
        }
        return entry;
      };
      parsedObj = parsedObj.map(sanitizeOfflineMediaEntry).filter(Boolean);
    }
    const sortedObj = sortSlotPayloadAscending(parsedObj);
    normalizedRaw = JSON.stringify(sortedObj, null, 2);
  } catch {}

  if (canonicalId === 'slot-1-nitnem') {
    const mig = migrateNitnemSlotRawJson(normalizedRaw);
    if (mig.migrated) {
      normalizedRaw = mig.rawJson;
    }
  }

  const envelope: StoredSlotEnvelope = {
    rawJson: normalizedRaw,
    updatedAt: Date.now(),
    itemCount: validation.itemCount || 1,
  };
  memoryRawStore.set(canonicalId, envelope);

  const unifiedRes = await setSlotInjectedPayload(canonicalId, normalizedRaw, envelope.itemCount);
  await idbPutSlot(canonicalId, envelope);

  // Also mirror into slots aggregate doc if compact
  if (!isPerDocOnlySlot(canonicalId) && normalizedRaw.length <= 200_000) {
    const slotsDocRef = doc(db, 'saheb_world_public_data', 'slots');
    syncPromiseWithTimeout(
      setDoc(slotsDocRef, { [canonicalId]: envelope, updatedAt: Date.now() }, { merge: true }),
      1800
    ).catch(() => {});
  }

  return { ok: unifiedRes.ok, itemCount: envelope.itemCount, offlineSaved: unifiedRes.offlineSaved };
}

export async function clearSlotInjectedItemsKeepingTombstones(
  slotId: AdminGranthSlotId,
  nextRawJson: string,
  nextCount: number,
  deletedTokens: string[] = []
): Promise<{ ok: boolean; itemCount: number; offlineSaved: boolean }> {
  const canonicalId = (resolveCanonicalSlotId(slotId) as AdminGranthSlotId | null) || slotId;
  let normalizedRaw = nextCount > 0 && nextRawJson.trim() ? sanitizeRawPayloadTags(nextRawJson.trim()) : '';

  if (normalizedRaw) {
    try {
      const parsedObj = JSON.parse(normalizedRaw);
      const sortedObj = sortSlotPayloadAscending(parsedObj);
      normalizedRaw = JSON.stringify(sortedObj, null, 2);
    } catch {}
    if (canonicalId === 'slot-1-nitnem') {
      const mig = migrateNitnemSlotRawJson(normalizedRaw);
      if (mig.migrated) normalizedRaw = mig.rawJson;
    }
  }

  const res = await clearOrDeleteSlotPayloadItems(canonicalId, normalizedRaw, nextCount, deletedTokens);

  if (res.itemCount === 0 || !normalizedRaw) {
    memoryRawStore.delete(canonicalId);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(getStorageKey(canonicalId));
        removeSlotFromConsolidatedLocalStorage(canonicalId);
      } catch {}
    }
    await idbDeleteSlot(canonicalId);
    if (!isPerDocOnlySlot(canonicalId)) {
      const slotsDocRef = doc(db, 'saheb_world_public_data', 'slots');
      syncPromiseWithTimeout(
        setDoc(slotsDocRef, { [canonicalId]: deleteField(), updatedAt: Date.now() }, { merge: true }),
        1800
      ).catch(() => {});
    }
  } else {
    const envelope: StoredSlotEnvelope = {
      rawJson: normalizedRaw,
      updatedAt: Date.now(),
      itemCount: res.itemCount,
    };
    memoryRawStore.set(canonicalId, envelope);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(getStorageKey(canonicalId), JSON.stringify(envelope));
        syncConsolidatedLocalStorage();
      } catch {}
    }
    await idbPutSlot(canonicalId, envelope);
    if (!isPerDocOnlySlot(canonicalId) && normalizedRaw.length <= 200_000) {
      const slotsDocRef = doc(db, 'saheb_world_public_data', 'slots');
      syncPromiseWithTimeout(
        setDoc(slotsDocRef, { [canonicalId]: envelope, updatedAt: Date.now() }, { merge: true }),
        1800
      ).catch(() => {});
    }
  }

  return res;
}

export async function purgeSingleInjectedSlot(slotId: AdminGranthSlotId): Promise<void> {
  const canonicalId = (resolveCanonicalSlotId(slotId) as AdminGranthSlotId | null) || slotId;
  memoryRawStore.delete(canonicalId);
  await purgeSlotData(canonicalId);
  await idbDeleteSlot(canonicalId);

  if (!isPerDocOnlySlot(canonicalId)) {
    const slotsDocRef = doc(db, 'saheb_world_public_data', 'slots');
    await syncPromiseWithTimeout(
      setDoc(slotsDocRef, { [canonicalId]: deleteField(), updatedAt: Date.now() }, { merge: true }),
      1800
    ).catch(() => {});
  }
}

export async function purgeAllInjectedSlots(): Promise<void> {
  memoryRawStore.clear();
  await purgeAllSlotsData();
  await idbClearAllSlots();

  const allPossibleSlotIds: AdminGranthSlotId[] = [
    ...ADMIN_GRANTH_SLOTS.map((s) => s.id),
    ...SGGS_21_CHAPTERS.map((c) => c.slotId),
  ];

  const cloudPurgePromise = (async () => {
    for (const sId of allPossibleSlotIds) {
      deleteDoc(doc(db, 'saheb_world_public_data', sId)).catch(() => {});
      deleteDoc(doc(db, 'injected_slots', sId)).catch(() => {});
    }
    const slotsDocRef = doc(db, 'saheb_world_public_data', 'slots');
    const updatePayload: Record<string, any> = { updatedAt: Date.now() };
    for (const slot of ADMIN_GRANTH_SLOTS) {
      if (!isPerDocOnlySlot(slot.id)) {
        updatePayload[slot.id] = deleteField();
      }
    }
    await setDoc(slotsDocRef, updatePayload, { merge: true });
  })().catch((err) => {
    console.warn('Firestore purge delete notice:', err);
  });

  await syncPromiseWithTimeout(cloudPurgePromise, 2500);
}

// -----------------------------------------------------------------------------
// JSON Normalization Helpers -> GranthChapters / NitnemSections / Sakhis / SGGS / All Card Views
// -----------------------------------------------------------------------------

function toLocalizedText(val: unknown, fallbackHi = ''): LocalizedText {
  if (typeof val === 'string') {
    const trimmed = stripSmartPasteTags(val).trim();
    return {
      hi: trimmed,
      pb: devanagariToGurmukhi(trimmed),
      en: trimmed,
    };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>;
    const hi = stripSmartPasteTags(String(obj.hi ?? obj.hindi ?? obj.original_text ?? obj.en ?? fallbackHi)).trim();
    const pb = stripSmartPasteTags(String(obj.pb ?? obj.pa ?? obj.punjabi ?? '')).trim() || devanagariToGurmukhi(hi);
    const en = stripSmartPasteTags(String(obj.en ?? obj.english ?? '')).trim() || hi;
    return { hi, pb, en };
  }
  const cleanFb = stripSmartPasteTags(fallbackHi);
  return {
    hi: cleanFb,
    pb: devanagariToGurmukhi(cleanFb),
    en: cleanFb,
  };
}

function toExplanationLocalizedText(val: unknown, fallbackHi = ''): LocalizedText {
  if (typeof val === 'string') {
    const trimmed = stripSmartPasteTags(val).trim();
    return { hi: trimmed, pb: '', en: '' };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>;
    const hi = stripSmartPasteTags(String(obj.hi ?? obj.hindi ?? obj.original_text ?? '')).trim();
    const pb = stripSmartPasteTags(String(obj.pb ?? obj.pa ?? obj.punjabi ?? '')).trim();
    const en = stripSmartPasteTags(String(obj.en ?? obj.english ?? '')).trim();
    return {
      hi: hi || stripSmartPasteTags(fallbackHi).trim(),
      pb: pb && pb !== hi ? pb : '',
      en: en && en !== hi ? en : '',
    };
  }
  return {
    hi: stripSmartPasteTags(fallbackHi).trim(),
    pb: '',
    en: '',
  };
}

function toStringLines(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .map((item) => (typeof item === 'string' ? item : String(item ?? '')))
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

function extractLocalizedLines(raw: Record<string, unknown>): { hi: string[]; pb: string[]; en: string[] } {
  const rawLines =
    raw.lines ??
    raw.moolVani ??
    raw.mool_vani ??
    raw.body ??
    raw.bodyHi ??
    raw.body_hi ??
    raw.content ??
    raw.original_text ??
    raw.text ??
    raw.vani ??
    raw.mulvani ??
    raw.couplet ??
    raw.description;
  if (rawLines && typeof rawLines === 'object' && !Array.isArray(rawLines)) {
    const loc = rawLines as Record<string, unknown>;
    const hi = toStringLines(loc.hi ?? loc.hindi ?? loc.devanagari ?? loc.en);
    const pbRaw = toStringLines(loc.pb ?? loc.pa ?? loc.gurmukhi ?? loc.punjabi).map((l) => sanitizePunjabiSacredText(l));
    const enRaw = toStringLines(loc.en ?? loc.english ?? loc.roman);
    const baseHi = hi.length > 0 ? hi : enRaw.length > 0 ? enRaw : pbRaw;
    return {
      hi: baseHi,
      pb: pbRaw.length > 0 ? pbRaw : baseHi.map((l) => devanagariToGurmukhi(l)),
      en: enRaw.length > 0 ? enRaw : baseHi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l)),
    };
  }
  const hi = toStringLines(rawLines);
  const pbExplicit = toStringLines(raw.punjabi_lines ?? raw.pbLines ?? raw.moolGurmukhi ?? raw.bodyPa ?? raw.bodyPb ?? raw.body_pa ?? raw.body_pb).map((l) =>
    sanitizePunjabiSacredText(l)
  );
  const enExplicit = toStringLines(raw.english_lines ?? raw.enLines ?? raw.transliteration ?? raw.bodyEn ?? raw.body_en);
  return {
    hi,
    pb: pbExplicit.length > 0 ? pbExplicit : hi.map((l) => devanagariToGurmukhi(l)),
    en: enExplicit.length > 0 ? enExplicit : hi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l)),
  };
}

function extractExplicitEnglishMeaning(obj: Record<string, unknown>): string {
  const candidates = [
    obj.englishTranslation,
    obj.translationEn,
    obj.englishBhavarth,
    obj.englishArth,
    obj.englishMeaning,
    obj.translation,
    obj.arth,
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const nested = (val as Record<string, unknown>).en ?? (val as Record<string, unknown>).english;
      if (typeof nested === 'string' && nested.trim()) {
        return nested.trim();
      }
    }
  }
  return '';
}

function parseShabdarthToTriple(
  rawShabdarth: unknown
): GranthVerse['shabdarth'] | undefined {
  if (!rawShabdarth) return undefined;
  if (typeof rawShabdarth === 'object' && !Array.isArray(rawShabdarth)) {
    const o = rawShabdarth as Record<string, unknown>;
    const toPairs = (arr: unknown, isPb = false, isEn = false): { word: string; meaning: string }[] => {
      if (!Array.isArray(arr)) return [];
      return arr
        .map((x) => {
          if (x && typeof x === 'object') {
            const xo = x as Record<string, unknown>;
            const rawWord = String(xo.word ?? xo.term ?? '').trim();
            const word = isPb
              ? sanitizePunjabiSacredText(rawWord)
              : isEn
              ? sanitizeEnglishSacredText(rawWord)
              : sanitizeSacredText(rawWord);
            const m = xo.meaning;
            const rawMeaning =
              typeof m === 'string'
                ? m
                : m && typeof m === 'object'
                ? String((m as Record<string, unknown>)[isPb ? 'pb' : isEn ? 'en' : 'hi'] ?? (m as Record<string, unknown>).hi ?? (m as Record<string, unknown>).en ?? '')
                : '';
            const meaning = isPb
              ? sanitizePunjabiSacredText(rawMeaning).trim()
              : isEn
              ? sanitizeEnglishSacredText(rawMeaning).trim()
              : sanitizeSacredText(rawMeaning).trim();
            if (word && meaning) return { word, meaning };
          }
          return null;
        })
        .filter((x): x is { word: string; meaning: string } => x !== null);
    };
    const hi = toPairs(o.hi, false, false);
    const pb = toPairs(o.pb, true, false);
    const en = toPairs(o.en, false, true);
    if (hi.length > 0 || pb.length > 0 || en.length > 0) {
      return {
        hi: hi.length > 0 ? hi : en,
        pb: pb.length > 0 ? pb : hi,
        en: en.length > 0 ? en : hi,
      };
    }
    return undefined;
  }

  if (Array.isArray(rawShabdarth)) {
    const hi: { word: string; meaning: string }[] = [];
    const pb: { word: string; meaning: string }[] = [];
    const en: { word: string; meaning: string }[] = [];
    rawShabdarth.forEach((entry) => {
      if (typeof entry === 'string') {
        const idxColon = entry.indexOf(':');
        if (idxColon > 0) {
          const w = sanitizeSacredText(entry.slice(0, idxColon)).trim();
          const rest = entry.slice(idxColon + 1).trim();
          const parts = rest.split('|').map((s) => s.trim());
          const mHi = sanitizeSacredText(parts[0] || rest);
          const mPb = parts[1] ? sanitizePunjabiSacredText(parts[1]) : '';
          const mEn = parts[2] ? sanitizeEnglishSacredText(parts[2]) : '';
          if (w && (mHi || mPb || mEn)) {
            if (mHi) hi.push({ word: w, meaning: mHi });
            pb.push({ word: w, meaning: mPb || mHi });
            en.push({ word: w, meaning: mEn || mHi });
          }
        }
      } else if (entry && typeof entry === 'object') {
        const eo = entry as Record<string, unknown>;
        const word = sanitizeSacredText(String(eo.word ?? eo.term ?? '')).trim();
        const wordPb = sanitizePunjabiSacredText(String(eo.wordPb ?? '')).trim();
        const wordEn = sanitizeEnglishSacredText(String(eo.wordEn ?? '')).trim();
        if (!word) return;
        const m = eo.meaning;
        if (typeof m === 'string') {
          const mHi = sanitizeSacredText(m).trim();
          hi.push({ word, meaning: mHi });
          pb.push({ word: wordPb || word, meaning: mHi });
          en.push({ word: wordEn || word, meaning: mHi });
        } else if (m && typeof m === 'object') {
          const mo = m as Record<string, unknown>;
          const mHi = sanitizeSacredText(String(mo.hi ?? mo.hindi ?? '')).trim();
          const mPb = sanitizePunjabiSacredText(String(mo.pb ?? mo.pa ?? '')).trim();
          const mEn = sanitizeEnglishSacredText(String(mo.en ?? mo.english ?? '')).trim();
          if (mHi || mPb || mEn) {
            hi.push({ word, meaning: mHi || mEn || mPb });
            pb.push({ word: wordPb || word, meaning: mPb || mHi });
            en.push({ word: wordEn || word, meaning: mEn || mHi });
          }
        }
      }
    });
    if (hi.length > 0 || pb.length > 0 || en.length > 0) {
      return { hi, pb, en };
    }
  }

  if (typeof rawShabdarth === 'string' && rawShabdarth.trim()) {
    return parseShabdarthToTriple(
      rawShabdarth
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    );
  }
  return undefined;
}

function normalizeSanitizedLocalized(val: unknown): LocalizedText | undefined {
  if (!val) return undefined;
  const loc = toExplanationLocalizedText(val);
  if (!loc.hi && !loc.pb && !loc.en) return undefined;
  const cleanHi = loc.hi ? enforceCollectivePronouns(sanitizeSacredText(loc.hi), 'hi') : '';
  const cleanPb =
    loc.pb && loc.pb !== loc.hi
      ? enforceCollectivePronouns(sanitizePunjabiSacredText(loc.pb), 'pb')
      : '';
  const cleanEn = loc.en ? sanitizeEnglishSacredText(loc.en) : '';
  return {
    hi: cleanHi,
    pb: cleanPb,
    en: cleanEn,
  };
}

function normalizeDialoguesArray(rawDialogues: unknown): GranthVerse['dialogues'] | undefined {
  if (!Array.isArray(rawDialogues) || rawDialogues.length === 0) return undefined;
  const result: NonNullable<GranthVerse['dialogues']> = [];
  rawDialogues.forEach((d) => {
    if (!d || typeof d !== 'object') return;
    const dobj = d as Record<string, unknown>;
    const rawRole = String(dobj.role || '').toLowerCase();
    const role: 'seeker' | 'satguru' =
      rawRole === 'seeker' || rawRole === 'satguru'
        ? (rawRole as 'seeker' | 'satguru')
        : String(dobj.speaker || '').includes('कबीर')
        ? 'satguru'
        : 'seeker';
    const defaultSpeaker =
      role === 'satguru'
        ? { hi: 'सतगुरु कबीर साहेब', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ', en: 'Satguru Kabir Saheb' }
        : { hi: 'धनी धर्मदास साहेब / जिज्ञासु', pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ / ਜਿਗਿਆਸੂ', en: 'Dhani Dharmadas Saheb / Seeker' };
    const speaker = dobj.speaker ? toLocalizedText(dobj.speaker) : defaultSpeaker;
    speaker.hi = sanitizeSacredText(speaker.hi || defaultSpeaker.hi);
    speaker.en = sanitizeEnglishSacredText(speaker.en || defaultSpeaker.en);

    const text = normalizeSanitizedLocalized(dobj.text) || { hi: '', pb: '', en: '' };
    let embeddedVerse: { hi: string[]; pb: string[]; en: string[] } | undefined;
    if (dobj.embeddedVerse) {
      const ev = dobj.embeddedVerse;
      if (Array.isArray(ev) || typeof ev === 'string') {
        const hi = toStringLines(ev).map((l) => sanitizeSacredText(l));
        if (hi.length > 0) {
          embeddedVerse = {
            hi,
            pb: hi.map((l) => devanagariToGurmukhi(l)),
            en: hi,
          };
        }
      } else if (ev && typeof ev === 'object') {
        const evo = ev as Record<string, unknown>;
        const hi = toStringLines(evo.hi ?? evo.hindi).map((l) => sanitizeSacredText(l));
        const pb = toStringLines(evo.pb ?? evo.pa);
        const en = toStringLines(evo.en ?? evo.english).map((l) => sanitizeEnglishSacredText(l));
        if (hi.length > 0 || pb.length > 0 || en.length > 0) {
          embeddedVerse = {
            hi: hi.length > 0 ? hi : en,
            pb: pb.length > 0 ? pb : hi.map((l) => devanagariToGurmukhi(l)),
            en: en.length > 0 ? en : hi,
          };
        }
      }
    }
    if (text.hi || embeddedVerse) {
      result.push({
        role,
        speaker,
        text,
        ...(embeddedVerse ? { embeddedVerse } : {}),
      });
    }
  });
  return result.length > 0 ? result : undefined;
}

function normalizeRawVerseToGranthVerse(item: unknown, idx: number): GranthVerse | null {
  if (typeof item === 'string') {
    const lines = toStringLines(item);
    if (lines.length === 0) return null;
    return {
      id: `injected-v-${idx + 1}`,
      type: 'pada',
      lines: {
        hi: lines,
        pb: lines.map((l) => devanagariToGurmukhi(l)),
        en: lines,
      },
    };
  }

  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  const lines = extractLocalizedLines(obj);
  const dialogues = normalizeDialoguesArray(obj.dialogues);
  const prasangPrishthabhumi = normalizeSanitizedLocalized(obj.prasangPrishthabhumi ?? obj.prasang);
  const bhavarthSource = obj.bhavarth ?? obj.context ?? obj.meaning ?? obj.saralBhavarth ?? obj.explanation ?? obj.description;
  const rawExplicitEnglish = extractExplicitEnglishMeaning(obj);
  const explicitEnglish = rawExplicitEnglish ? sanitizeEnglishSacredText(rawExplicitEnglish) : '';

  let bhavarth = bhavarthSource ? toExplanationLocalizedText(bhavarthSource) : undefined;
  if (explicitEnglish && bhavarth) {
    bhavarth = {
      ...bhavarth,
      en: explicitEnglish,
    };
  }

  const firstDialogueLine =
    dialogues?.find((d) => d.embeddedVerse?.hi?.length)?.embeddedVerse?.hi?.[0] ||
    dialogues?.[0]?.text?.hi ||
    '';

  if (lines.hi.length === 0 && !bhavarth?.hi && !explicitEnglish && !dialogues?.length) return null;
  const sanitizedHiLines = lines.hi.map((l) => sanitizeSacredText(l)).filter(Boolean);
  const finalLines =
    sanitizedHiLines.length > 0
      ? {
          ...lines,
          hi: sanitizedHiLines,
        }
      : lines.hi.length > 0
      ? lines
      : dialogues?.find((d) => d.embeddedVerse?.hi?.length)?.embeddedVerse || {
          hi: [sanitizeSacredText(bhavarth?.hi || firstDialogueLine || '') || explicitEnglish || ''],
          pb: [sanitizePunjabiSacredText(bhavarth?.pb || '') || devanagariToGurmukhi(firstDialogueLine) || explicitEnglish || ''],
          en: [bhavarth?.en || explicitEnglish || firstDialogueLine || ''],
        };

  if (bhavarth && (bhavarth.hi || bhavarth.pb || bhavarth.en)) {
    bhavarth = {
      hi: bhavarth.hi ? enforceCollectivePronouns(sanitizeSacredText(bhavarth.hi), 'hi') : '',
      pb:
        bhavarth.pb && bhavarth.pb.trim() !== bhavarth.hi.trim()
          ? enforceCollectivePronouns(sanitizePunjabiSacredText(bhavarth.pb), 'pb')
          : '',
      en: bhavarth.en ? sanitizeEnglishSacredText(bhavarth.en) : '',
    };
  }

  const validTypes = [
    'doha', 'chaupai', 'pada', 'ramaini', 'shabad', 'salok', 'ulatbaasi',
    'sakhi', 'chhand', 'katha', 'mangal', 'aarti', 'stuti', 'vandana', 'sortha',
  ];
  const rawType = typeof obj.type === 'string' && validTypes.includes(obj.type) ? (obj.type as GranthVerse['type']) : 'pada';

  const resolvedEnglishRaw =
    explicitEnglish ||
    (bhavarth?.en && bhavarth.en.trim() && bhavarth.en.trim() !== bhavarth.hi.trim() ? bhavarth.en.trim() : '');
  const resolvedEnglish = resolvedEnglishRaw ? sanitizeEnglishSacredText(resolvedEnglishRaw) : '';

  const shabdarth = parseShabdarthToTriple(obj.shabdarth ?? obj.wordMeanings);
  const saralBhavarth = obj.saralBhavarth ? normalizeSanitizedLocalized(obj.saralBhavarth) : bhavarth;
  const deepInsight = normalizeSanitizedLocalized(obj.deepInsight);
  const contemplation = normalizeSanitizedLocalized(obj.contemplation ?? obj.chintan);
  const practicalApplication = normalizeSanitizedLocalized(obj.practicalApplication ?? obj.acharana);
  const samarpanPrayer = normalizeSanitizedLocalized(obj.samarpanPrayer ?? obj.samarpan);
  const spiritualEssence = normalizeSanitizedLocalized(obj.spiritualEssence);

  let dailyDiscipline: GranthVerse['dailyDiscipline'] | undefined;
  if (obj.dailyDiscipline && typeof obj.dailyDiscipline === 'object') {
    const dd = obj.dailyDiscipline as Record<string, unknown>;
    const ddTitle = normalizeSanitizedLocalized(dd.title ?? 'हमारा आज का संकल्प') || {
      hi: 'हमारा आज का संकल्प',
      pb: 'ਸਾਡਾ ਅੱਜ ਦਾ ਸੰਕਲਪ',
      en: 'Our Daily Resolution',
    };
    const ddAction = normalizeSanitizedLocalized(dd.actionStep ?? dd.action ?? dd.text);
    if (ddAction?.hi) {
      dailyDiscipline = { title: ddTitle, actionStep: ddAction };
    }
  } else if (typeof obj.dailyDiscipline === 'string' && obj.dailyDiscipline.trim()) {
    const actionLoc = normalizeSanitizedLocalized(obj.dailyDiscipline);
    if (actionLoc?.hi) {
      dailyDiscipline = {
        title: { hi: 'हमारा आज का संकल्प', pb: 'ਸਾਡਾ ਅੱਜ ਦਾ ਸੰਕਲਪ', en: 'Our Daily Resolution' },
        actionStep: actionLoc,
      };
    }
  }

  return {
    id: (obj.id as string | number) ?? `injected-v-${idx + 1}`,
    type: rawType,
    lines: finalLines,
    ...(prasangPrishthabhumi ? { prasangPrishthabhumi } : {}),
    ...(dialogues ? { dialogues } : {}),
    ...(shabdarth ? { shabdarth } : {}),
    bhavarth,
    ...(resolvedEnglish ? { englishTranslation: resolvedEnglish } : {}),
    ...(saralBhavarth ? { saralBhavarth } : {}),
    ...(deepInsight ? { deepInsight } : {}),
    ...(dailyDiscipline ? { dailyDiscipline } : {}),
    ...(contemplation ? { contemplation } : {}),
    ...(practicalApplication ? { practicalApplication } : {}),
    ...(samarpanPrayer ? { samarpanPrayer } : {}),
    ...(spiritualEssence ? { spiritualEssence } : {}),
  };
}

const NITNEM_CATEGORY_SCOPES = new Set([
  'vandana',
  'prabhat',
  'prabhat-path',
  'sandhya',
  'sandhya-path',
  'gayatri',
  'poonam',
  'poonam-mahatmya',
  'chalisa',
  'barahmasi',
  'teesa',
  'teesa-yantra',
]);

export function getInjectedGranthChapters(slotId: AdminGranthSlotId): GranthChapter[] | null {
  const canonicalId = (resolveCanonicalSlotId(slotId) as AdminGranthSlotId | null) || slotId;
  const deletedSet = new Set(getSlotDeletedIds(canonicalId));
  if (deletedSet.has(RAW_CLEARED_TOMBSTONE)) return null;

  const parsed = getSlotParsedData(slotId);
  if (!parsed) return null;

  const slotMeta = ADMIN_GRANTH_SLOTS.find((s) => s.id === slotId);
  const defaultTitle = slotMeta?.title || { hi: 'अध्याय १', pb: 'ਅਧਿਆਇ ੧', en: 'Chapter 1' };

  let rawChapters: unknown[] = [];
  if (Array.isArray(parsed)) {
    // Do NOT collapse Slot #1 Nitnem chapters that carry category-scope sectionIds (e.g. 'prabhat', 'sandhya')
    const hasSpecificSectionIds =
      slotId !== 'slot-1-nitnem' &&
      parsed.some((el) => {
        if (!el || typeof el !== 'object') return false;
        const rec = el as Record<string, unknown>;
        if (Array.isArray(rec.verses) || typeof rec.sectionId !== 'string') return false;
        return !NITNEM_CATEGORY_SCOPES.has(rec.sectionId.trim().toLowerCase());
      });
    if (hasSpecificSectionIds) {
      // Group flat verse items by their sectionId so multiple injected verses stay inside their matching Bijak/Kabir Sagar chapter
      const grouped = new Map<string, { sectionId?: string; items: Record<string, unknown>[] }>();
      parsed.forEach((el, elIdx) => {
        if (!el || typeof el !== 'object') return;
        const obj = el as Record<string, unknown>;
        const secId = typeof obj.sectionId === 'string' && obj.sectionId.trim() ? obj.sectionId.trim() : `${slotId}-sec-${elIdx + 1}`;
        if (!grouped.has(secId)) grouped.set(secId, { sectionId: typeof obj.sectionId === 'string' ? obj.sectionId.trim() : undefined, items: [] });
        grouped.get(secId)!.items.push(obj);
      });
      rawChapters = Array.from(grouped.entries()).map(([secId, grp]) => {
        const first = grp.items[0];
        return {
          id: secId,
          sectionId: grp.sectionId || secId,
          title: first.sectionTitle ?? first.title ?? defaultTitle,
          verses: grp.items,
        };
      });
    } else {
      const looksLikeChapters =
        slotId === 'slot-1-nitnem' ||
        parsed.some(
          (el) =>
            el &&
            typeof el === 'object' &&
            (Array.isArray((el as Record<string, unknown>).verses) ||
              'title' in (el as Record<string, unknown>) ||
              'chapterNumber' in (el as Record<string, unknown>) ||
              'name' in (el as Record<string, unknown>))
        );
      if (looksLikeChapters) {
        rawChapters = sortItemsAscending(parsed);
      } else {
        const verses = sortItemsAscending(parsed)
          .filter((v, i) => !v || typeof v !== 'object' ? true : !isRawItemDeleted(v as Record<string, unknown>, deletedSet, canonicalId, i))
          .map((v, i) => normalizeRawVerseToGranthVerse(v, i))
          .filter((v): v is GranthVerse => v !== null && !deletedSet.has(String(v.id)));
        if (verses.length === 0) return null;
        return [
          {
            id: `${slotId}-ch-1`,
            chapterNumber: 1,
            title: defaultTitle,
            subtitle: slotMeta?.description || defaultTitle,
            description: slotMeta?.description || defaultTitle,
            verses,
          },
        ];
      }
    }
  } else if (typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.chapters)) {
      rawChapters = sortItemsAscending(obj.chapters);
    } else if (Array.isArray(obj.sections)) {
      rawChapters = sortItemsAscending(obj.sections);
    } else if (Array.isArray(obj.items)) {
      rawChapters = sortItemsAscending(obj.items);
    } else if (Array.isArray(obj.verses)) {
      if (isRawItemDeleted(obj, deletedSet, canonicalId, 0)) return null;
      const verses = sortItemsAscending(obj.verses)
        .filter((v, i) => !v || typeof v !== 'object' ? true : !isRawItemDeleted(v as Record<string, unknown>, deletedSet, canonicalId, i))
        .map((v, i) => normalizeRawVerseToGranthVerse(v, i))
        .filter((v): v is GranthVerse => v !== null && !deletedSet.has(String(v.id)));
      if (verses.length === 0) return null;
      return [
        {
          id: String(obj.id || obj.sectionId || `${slotId}-ch-1`),
          ...(typeof obj.sectionId === 'string' && obj.sectionId.trim() ? { sectionId: obj.sectionId.trim() } : {}),
          chapterNumber: 1,
          title: obj.title ? toLocalizedText(obj.title) : defaultTitle,
          subtitle: obj.subtitle
            ? toLocalizedText(obj.subtitle)
            : (slotMeta?.description || defaultTitle),
          description: obj.description ? toLocalizedText(obj.description) : defaultTitle,
          verses,
        },
      ];
    } else {
      if (isRawItemDeleted(obj, deletedSet, canonicalId, 0)) return null;
      const singleVerse = normalizeRawVerseToGranthVerse(obj, 0);
      if (!singleVerse) {
        // Generic object fallback: render key-value pairs cleanly
        const kvLines = Object.entries(obj)
          .slice(0, 12)
          .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
        if (kvLines.length === 0) return null;
        return [
          {
            id: `${slotId}-ch-1`,
            chapterNumber: 1,
            title: obj.title ? toLocalizedText(obj.title) : defaultTitle,
            subtitle: slotMeta?.description || defaultTitle,
            description: slotMeta?.description || defaultTitle,
            verses: [
              {
                id: `${slotId}-kv-1`,
                type: 'pada',
                lines: {
                  hi: kvLines,
                  pb: kvLines.map((l) => devanagariToGurmukhi(l)),
                  en: kvLines,
                },
              },
            ],
          },
        ];
      }
      if (deletedSet.has(String(singleVerse.id))) return null;
      return [
        {
          id: String(obj.id || obj.sectionId || `${slotId}-ch-1`),
          ...(typeof obj.sectionId === 'string' && obj.sectionId.trim() ? { sectionId: obj.sectionId.trim() } : {}),
          chapterNumber: 1,
          title: obj.title ? toLocalizedText(obj.title) : defaultTitle,
          subtitle: obj.subtitle
            ? toLocalizedText(obj.subtitle)
            : {
                hi: 'प्रशासक द्वारा लोडेड पावन पाठ',
                pb: 'ਪ੍ਰਸ਼ਾਸਕ ਦੁਆਰਾ ਲੋਡ ਕੀਤਾ ਪਾਵਨ ਪਾਠ',
                en: 'Admin-injected sacred entry',
              },
          description: obj.context ? toLocalizedText(obj.context) : defaultTitle,
          verses: [singleVerse],
        },
      ];
    }
  }

  const chapters: GranthChapter[] = [];
  rawChapters.forEach((rawCh, idx) => {
    if (!rawCh || typeof rawCh !== 'object') return;
    const chObj = rawCh as Record<string, unknown>;
    const rawTitle = chObj.title ?? chObj.name ?? chObj.heading;
    const title = rawTitle ? toLocalizedText(rawTitle) : toLocalizedText(`प्रविष्टि ${idx + 1}`);

    let verses: GranthVerse[] = [];
    if (Array.isArray(chObj.verses) && chObj.verses.length > 0) {
      const chBhavarthSrc =
        chObj.bhavarth ?? chObj.meaning ?? chObj.context ?? chObj.saralBhavarth ?? chObj.explanation;
      const chBhavarthLoc = chBhavarthSrc ? toLocalizedText(chBhavarthSrc) : undefined;
      if (chBhavarthLoc?.hi) {
        chBhavarthLoc.hi = sanitizeSacredText(chBhavarthLoc.hi);
        if (!chBhavarthLoc.pb || chBhavarthLoc.pb === chBhavarthLoc.hi) {
          chBhavarthLoc.pb = devanagariToGurmukhi(chBhavarthLoc.hi);
        }
      }
      const chExplicitEnglish = extractExplicitEnglishMeaning(chObj);
      const chEnglish = chExplicitEnglish ? sanitizeEnglishSacredText(chExplicitEnglish) : '';

      verses = chObj.verses
        .map((v, vIdx) => normalizeRawVerseToGranthVerse(v, vIdx))
        .filter((v): v is GranthVerse => v !== null)
        .map((v) => ({
          ...v,
          bhavarth: v.bhavarth || chBhavarthLoc,
          englishTranslation: v.englishTranslation || (chEnglish || undefined),
        }));
    } else {
      const single = normalizeRawVerseToGranthVerse(chObj, 0);
      if (single) verses = [single];
    }

    if (verses.length === 0) {
      const kvLines = Object.entries(chObj)
        .filter(([k]) => !['id', 'title', 'name'].includes(k))
        .slice(0, 8)
        .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
      if (kvLines.length === 0) return;
      verses = [
        {
          id: `${slotId}-kv-${idx + 1}`,
          type: 'pada',
          lines: {
            hi: kvLines,
            pb: kvLines.map((l) => devanagariToGurmukhi(l)),
            en: kvLines,
          },
        },
      ];
    }

    const chSectionId =
      typeof chObj.sectionId === 'string' && chObj.sectionId.trim()
        ? chObj.sectionId.trim()
        : undefined;
    const isCategoryOnlyScope = chSectionId ? NITNEM_CATEGORY_SCOPES.has(chSectionId.toLowerCase()) : false;
    const chCompositeKey =
      typeof chObj.compositeKey === 'string' && chObj.compositeKey.trim()
        ? chObj.compositeKey.trim()
        : undefined;

    const extractedOrder = extractNumericOrder(chObj, idx);
    const hasExplicitOrder = extractedOrder < 50000;
    const resolvedChapterNum =
      typeof chObj.chapterNumber === 'number'
        ? chObj.chapterNumber
        : hasExplicitOrder
        ? extractedOrder
        : idx + 1;

    const chLifeMessage = chObj.lifeMessage ? toLocalizedText(chObj.lifeMessage) : undefined;

    chapters.push({
      id: String(chObj.id || (!isCategoryOnlyScope ? chSectionId : '') || chCompositeKey || `${slotId}-ch-${idx + 1}`),
      ...(chSectionId ? { sectionId: chSectionId } : {}),
      ...(chCompositeKey ? { compositeKey: chCompositeKey } : {}),
      chapterNumber: resolvedChapterNum,
      ...(hasExplicitOrder ? { order: extractedOrder } : {}),
      title,
      subtitle: chObj.subtitle
        ? toLocalizedText(chObj.subtitle)
        : (slotMeta?.description || title),
      description: chObj.description
        ? toLocalizedText(chObj.description)
        : chObj.context
        ? toLocalizedText(chObj.context)
        : title,
      ...(chLifeMessage ? { lifeMessage: chLifeMessage } : {}),
      ...(chObj.body !== undefined ? { body: chObj.body as GranthChapter['body'] } : {}),
      ...(typeof chObj.bodyHi === 'string' ? { bodyHi: chObj.bodyHi } : {}),
      ...(typeof chObj.moolVani === 'string' ? { moolVani: chObj.moolVani } : {}),
      ...(typeof chObj.content === 'string' ? { content: chObj.content } : {}),
      verses,
    });
  });

  const filteredChapters = chapters
    .filter((ch, idx) =>
      !isRawItemDeleted(
        {
          id: ch.id,
          sectionId: ch.sectionId,
          compositeKey: ch.compositeKey,
          title: ch.title,
        },
        deletedSet,
        canonicalId,
        idx
      )
    )
    .map((ch) => ({
      ...ch,
      verses: (ch.verses || []).filter((v) => !deletedSet.has(String(v.id))),
    }))
    .filter((ch) => ch.verses.length > 0 || Boolean(ch.body || ch.bodyHi || ch.moolVani || ch.content));

  const sortedChapters = sortItemsAscending(filteredChapters);
  return sortedChapters.length > 0 ? sortedChapters : null;
}

type NitnemMajorCategoryId = NonNullable<NitnemSection['majorCategoryId']>;

const NITNEM_CATEGORY_DEFS: Array<{
  id: NitnemMajorCategoryId;
  title: { hi: string; pb: string; en: string };
  keywords: string[];
}> = [
  {
    id: 'vandana',
    title: { hi: '०. बंदीछोड़ वंदना', pb: '੦. ਬੰਦੀਛੋੜ ਵੰਦਨਾ', en: '0. Bandichhod Vandana' },
    keywords: ['बंदीछोड़', 'bandichhod', '1_vani_0_1', '0.'],
  },
  {
    id: 'prabhat-path',
    title: { hi: '१. प्रभात (प्रातः) पाठ', pb: '੧. ਪ੍ਰਭਾਤ (ਪ੍ਰਾਤਹ) ਪਾਠ', en: '1. Prabhat (Morning) Path' },
    keywords: ['प्रभात', 'प्रातः', 'prabhat', 'morning', 'सुमिरन', 'आरम्भ', 'वंदना', '1.'],
  },
  {
    id: 'sandhya-path',
    title: { hi: '२. मूल संध्या पाठ', pb: '੨. ਮੂਲ ਸੰਧਿਆ ਪਾਠ', en: '2. Mool Sandhya (Evening) Path' },
    keywords: ['संध्या', 'sandhya', 'evening', 'आरती', 'aarti', '2.'],
  },
  {
    id: 'gayatri',
    title: { hi: '३. गायत्री', pb: '੩. ਗਾਇਤਰੀ', en: '3. Gayatri Path' },
    keywords: ['गायत्री', 'gayatri', '3.'],
  },
  {
    id: 'poonam-mahatmya',
    title: { hi: '४. पूनो महात्म्य पाठ', pb: '੪. ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ', en: '4. Poonam Mahatmya Path' },
    keywords: ['पूनो', 'पूर्णमासी', 'पूनम', 'महात्म्य', 'poonam', 'purnima', '4.'],
  },
  {
    id: 'chalisa',
    title: { hi: '५. सतगुरु कबीर चालीसा पाठ', pb: '੫. ਸਤਗੁਰੂ ਕਬੀਰ ਚਾਲੀਸਾ ਪਾਠ', en: '5. Satguru Kabir Chalisa Path' },
    keywords: ['चालीसा', 'chalisa', '5.'],
  },
  {
    id: 'barahmasi',
    title: { hi: '६. बारहमासी पाठ', pb: '੬. ਬਾਰਹਮਾਸੀ ਪਾਠ', en: '6. Barahmasi Path' },
    keywords: ['बारहमासी', 'barahmasi', 'बारह', '6.'],
  },
  {
    id: 'teesa-yantra',
    title: { hi: '७. तीसा यंत्र', pb: '੭. ਤੀਸਾ ਯੰਤਰ', en: '7. Teesa Yantra' },
    keywords: ['तीसा', 'यंत्र', 'teesa', 'yantra', '7.'],
  },
];

function inferNitnemCategory(ch: GranthChapter, fallbackIndex: number): { id: NitnemMajorCategoryId; title: { hi: string; pb: string; en: string } } {
  const scope = inferNitnemScopeForEntry({
    id: ch.id,
    sectionId: ch.sectionId,
    compositeKey: ch.compositeKey,
    title: ch.title.hi,
  });
  const meta = getCategoryMetaForScope(scope);
  if (meta) {
    return { id: meta.categoryId, title: meta.title };
  }
  const haystack = `${ch.id} ${ch.title.hi} ${ch.title.pb} ${ch.title.en}`.toLowerCase();
  for (const cat of NITNEM_CATEGORY_DEFS) {
    if (cat.keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      return { id: cat.id, title: cat.title };
    }
  }
  const byIdx = NITNEM_CATEGORY_DEFS[fallbackIndex % NITNEM_CATEGORY_DEFS.length];
  return byIdx ? { id: byIdx.id, title: byIdx.title } : { id: 'prabhat-path', title: NITNEM_CATEGORY_DEFS[1].title };
}

function buildNitnemSubIdToSectionIdMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const sec of NITNEM_SECTION_STUBS) {
    map.set(sec.id, sec.id);
  }
  return map;
}

const NITNEM_SUB_ID_TO_SECTION_ID = buildNitnemSubIdToSectionIdMap();

function applySlotToNitnemSections(
  sections: NitnemSection[],
  slotId: AdminGranthSlotId,
  preferredMatchTokens: string[] = []
): NitnemSection[] {
  const injectedChapters = getInjectedGranthChapters(slotId);
  if (!injectedChapters || injectedChapters.length === 0) {
    return sections;
  }

  const updated = sections.map((sec) => ({ ...sec }));
  const matchedTargetIndices = new Set<number>();
  const usedIds = new Set<string>(updated.map((s) => s.id));
  const unmatchedChapters: Array<{ ch: GranthChapter; idx: number; scope: NitnemSectionScopeId }> = [];
  const seenPrabhatTitles = new Set<string>();
  const explicitSandhyaTitles = new Set<string>();
  injectedChapters.forEach((ch) => {
    const tok =
      parseNitnemScopeFromToken(ch.compositeKey) ||
      parseNitnemScopeFromToken(ch.sectionId) ||
      parseNitnemScopeFromToken(ch.id);
    if (tok === 'sandhya') {
      const f = normalizeNitnemTitleFuzzy(ch.title.hi, false);
      if (f) explicitSandhyaTitles.add(f);
    }
  });

  injectedChapters.forEach((ch, idx) => {
    const mappedVerses: NitnemVersePair[] = ch.verses.map((v, vIdx) => {
      const explicitEn =
        v.englishTranslation ||
        v.translationEn ||
        (v.bhavarth?.en && v.bhavarth.en.trim() !== (v.bhavarth.hi || '').trim() ? v.bhavarth.en.trim() : '');
      return {
        id: v.id || `${slotId}-inj-${idx}-${vIdx}`,
        type: (v.type === 'katha' ? 'pada' : v.type) as NitnemVersePair['type'],
        lines: {
          hi: v.lines.hi,
          pb: v.lines.pb,
          en: v.lines.en,
        },
        shabdarth: v.shabdarth,
        bhavarth: v.bhavarth,
        ...(explicitEn ? { englishTranslation: explicitEn } : {}),
        spiritualEssence: v.spiritualEssence || v.deepInsight,
      };
    });

    const isDummyPlaceholder =
      mappedVerses.length === 0 ||
      mappedVerses.every((v) =>
        v.lines?.hi?.some((l) => l.includes('पावन वचनों का अमृत सुमिरन'))
      );
    if (isDummyPlaceholder && !ch.body && !ch.bodyHi && !ch.moolVani && !ch.content) {
      return;
    }

    const explicitOrder = typeof ch.order === 'number' ? ch.order : undefined;
    const chScope = inferNitnemScopeForEntry(
      {
        id: ch.id,
        sectionId: ch.sectionId,
        compositeKey: ch.compositeKey,
        title: ch.title.hi,
        order: explicitOrder,
      },
      seenPrabhatTitles,
      explicitSandhyaTitles
    );
    if (chScope === 'prabhat') {
      const f = normalizeNitnemTitleFuzzy(ch.title.hi, false);
      if (f) seenPrabhatTitles.add(f);
    }

    const chTitleNorm = normalizeNitnemTitleFuzzy(ch.title.hi, false);
    const chComposite = ch.compositeKey || getNitnemCompositeKey(chScope, ch.title.hi);
    const mappedStubId = NITNEM_SUB_ID_TO_SECTION_ID.get(ch.id) || ch.id;

    let targetIdx = -1;

    if (slotId === 'slot-1-nitnem') {
      const isOpeningChapter0 = ch.chapterNumber === 0 || ch.id === '1_vani_0_1';
      if (isOpeningChapter0) {
        targetIdx = updated.findIndex(
          (s, sIdx) =>
            !matchedTargetIndices.has(sIdx) &&
            (s.id === '1_vani_0_1' || s.chapterNumber === 0)
        );
      } else {
        // Tier 1: Exact section-scoped stub ID or sub-chapter alias match
        targetIdx = updated.findIndex(
          (s, sIdx) =>
            !matchedTargetIndices.has(sIdx) &&
            (s.id === mappedStubId ||
              s.id === ch.id ||
              (getScopeFromCategoryId(s.majorCategoryId) === chScope && s.id === ch.sectionId))
        );

        // Tier 2: Canonical smart fuzzy matcher (ID / compositeKey / exact fuzzy / core-parens-stripped / global #1..67 order / token overlap)
        if (targetIdx < 0) {
          const fuzzyMatch = matchNitnemChapterStub(
            {
              id: ch.id,
              sectionId: ch.sectionId,
              compositeKey: chComposite,
              title: ch.title.hi,
              order: explicitOrder,
            },
            chScope
          );
          if (fuzzyMatch) {
            const candIdx = updated.findIndex((s) => s.id === fuzzyMatch.canonical.sectionId);
            if (candIdx >= 0) {
              if (!matchedTargetIndices.has(candIdx)) {
                targetIdx = candIdx;
              } else {
                // Duplicate entry mapped to an already-populated canonical stub: keep whichever has richer verses,
                // and never leak a duplicate into Prabhat / 'आरंभ वंदना'!
                if (mappedVerses.length > (updated[candIdx].verses?.length || 0)) {
                  updated[candIdx] = {
                    ...updated[candIdx],
                    verses: mappedVerses,
                    totalVerses: mappedVerses.length,
                    estimatedMinutes: Math.max(2, Math.ceil(mappedVerses.length * 0.6)),
                  };
                }
                return;
              }
            }
          }
        }

        // Tier 3: Normalized title scan strictly within same section (`sScope === chScope`)
        if (targetIdx < 0 && chTitleNorm) {
          targetIdx = updated.findIndex((s, sIdx) => {
            if (matchedTargetIndices.has(sIdx)) return false;
            const sScope = getScopeFromCategoryId(s.majorCategoryId);
            if (sScope !== chScope) return false;
            return (
              normalizeNitnemTitleFuzzy(s.title.hi, false) === chTitleNorm ||
              normalizeNitnemTitleFuzzy(s.title.pb, false) === chTitleNorm ||
              normalizeNitnemTitleFuzzy(s.title.en, false) === chTitleNorm
            );
          });
        }
      }
    } else {
      targetIdx = updated.findIndex(
        (s, sIdx) =>
          !matchedTargetIndices.has(sIdx) &&
          (s.id === ch.id ||
            s.title.hi.trim().toLowerCase() === ch.title.hi.trim().toLowerCase() ||
            s.majorCategoryTitle?.hi.trim().toLowerCase() === ch.title.hi.trim().toLowerCase())
      );

      if (targetIdx < 0 && preferredMatchTokens.length > 0 && idx === 0) {
        targetIdx = updated.findIndex((s, sIdx) =>
          !matchedTargetIndices.has(sIdx) &&
          preferredMatchTokens.some(
            (tok) =>
              s.id.toLowerCase().includes(tok) ||
              s.title.hi.toLowerCase().includes(tok) ||
              s.title.en.toLowerCase().includes(tok)
          )
        );
      }
    }

    if (targetIdx >= 0) {
      matchedTargetIndices.add(targetIdx);
      const existingSec = updated[targetIdx];
      const mergedTitle = ch.title.hi
        ? {
            hi: ch.title.hi,
            pb: ch.title.pb && ch.title.pb !== ch.title.hi ? ch.title.pb : existingSec.title.pb || ch.title.pb,
            en: ch.title.en && ch.title.en !== ch.title.hi ? ch.title.en : existingSec.title.en || ch.title.en,
          }
        : existingSec.title;
      updated[targetIdx] = {
        ...existingSec,
        ...(typeof ch.order === 'number' ? { order: ch.order } : {}),
        ...(typeof ch.chapterNumber === 'number' ? { chapterNumber: ch.chapterNumber } : {}),
        title: mergedTitle,
        subtitle: ch.subtitle || existingSec.subtitle,
        ...(ch.lifeMessage ? { lifeMessage: ch.lifeMessage } : {}),
        ...(ch.body !== undefined ? { body: ch.body } : {}),
        ...(typeof ch.bodyHi === 'string' ? { bodyHi: ch.bodyHi } : {}),
        ...(typeof ch.moolVani === 'string' ? { moolVani: ch.moolVani } : {}),
        ...(typeof ch.content === 'string' ? { content: ch.content } : {}),
        ...(mappedVerses.length > 0
          ? {
              verses: mappedVerses,
              totalVerses: mappedVerses.length,
              estimatedMinutes: Math.max(2, Math.ceil(mappedVerses.length * 0.6)),
            }
          : existingSec.verses && existingSec.verses.length > 0
          ? {}
          : {
              verses: mappedVerses,
              totalVerses: mappedVerses.length,
            }),
      };
    } else {
      if (ch.chapterNumber === 0 || ch.id === '1_vani_0_1') {
        const catMeta = getCategoryMetaForScope(chScope);
        const newSec: NitnemSection = {
          id: ch.id || '1_vani_0_1',
          chapterNumber: 0,
          order: 1,
          majorCategoryId: catMeta.categoryId,
          majorCategoryTitle: catMeta.title,
          title: ch.title,
          subtitle: ch.subtitle,
          iconName: 'BookOpen',
          estimatedMinutes: Math.max(2, Math.ceil(mappedVerses.length * 0.6)),
          totalVerses: mappedVerses.length,
          verses: mappedVerses,
          ...(ch.lifeMessage ? { lifeMessage: ch.lifeMessage } : {}),
          ...(ch.body !== undefined ? { body: ch.body } : {}),
          ...(typeof ch.bodyHi === 'string' ? { bodyHi: ch.bodyHi } : {}),
          ...(typeof ch.moolVani === 'string' ? { moolVani: ch.moolVani } : {}),
          ...(typeof ch.content === 'string' ? { content: ch.content } : {}),
        };
        updated.unshift(newSec);
      } else {
        unmatchedChapters.push({ ch, idx, scope: chScope });
      }
    }
  });

  if (unmatchedChapters.length > 0) {
    unmatchedChapters.forEach(({ ch, idx, scope }) => {
      const mappedVerses: NitnemVersePair[] = ch.verses.map((v, vIdx) => {
        const explicitEn =
          v.englishTranslation ||
          v.translationEn ||
          (v.bhavarth?.en && v.bhavarth.en.trim() !== (v.bhavarth.hi || '').trim() ? v.bhavarth.en.trim() : '');
        return {
          id: v.id || `${slotId}-extra-${idx}-${vIdx}`,
          type: (v.type === 'katha' ? 'pada' : v.type) as NitnemVersePair['type'],
          lines: {
            hi: v.lines.hi,
            pb: v.lines.pb,
            en: v.lines.en,
          },
          shabdarth: v.shabdarth,
          bhavarth: v.bhavarth,
          ...(explicitEn ? { englishTranslation: explicitEn } : {}),
          spiritualEssence: v.spiritualEssence || v.deepInsight,
        };
      });
      const isDummyUnmatched =
        mappedVerses.length === 0 ||
        mappedVerses.every((v) =>
          v.lines?.hi?.some((l) => l.includes('पावन वचनों का अमृत सुमिरन'))
        );
      if (isDummyUnmatched && !ch.body && !ch.bodyHi && !ch.moolVani && !ch.content) {
        return;
      }

      const catMeta = getCategoryMetaForScope(scope);
      const rawCandidateId =
        ch.id && !NITNEM_CATEGORY_SCOPES.has(ch.id.toLowerCase())
          ? ch.id
          : ch.compositeKey || `${scope}::${ch.title.hi || idx + 1}`;
      let uniqueId = rawCandidateId;
      if (usedIds.has(uniqueId)) {
        uniqueId = `${rawCandidateId}-${idx + 1}`;
      }
      usedIds.add(uniqueId);

      const newSec: NitnemSection = {
        id: uniqueId,
        ...(typeof ch.order === 'number' ? { order: ch.order } : {}),
        ...(typeof ch.chapterNumber === 'number' ? { chapterNumber: ch.chapterNumber } : {}),
        majorCategoryId: catMeta.categoryId,
        majorCategoryTitle: catMeta.title,
        title: ch.title,
        subtitle: ch.subtitle,
        iconName: 'BookOpen',
        estimatedMinutes: Math.max(2, Math.ceil(mappedVerses.length * 0.6)),
        totalVerses: mappedVerses.length,
        verses: mappedVerses,
        ...(ch.lifeMessage ? { lifeMessage: ch.lifeMessage } : {}),
        ...(ch.body !== undefined ? { body: ch.body } : {}),
        ...(typeof ch.bodyHi === 'string' ? { bodyHi: ch.bodyHi } : {}),
        ...(typeof ch.moolVani === 'string' ? { moolVani: ch.moolVani } : {}),
        ...(typeof ch.content === 'string' ? { content: ch.content } : {}),
      };

      if (ch.chapterNumber === 0 || ch.id === '1_vani_0_1') {
        updated.unshift(newSec);
      } else {
        updated.push(newSec);
      }
    });
  }

  return updated;
}

export function getInjectedNitnemSections(baseSections: NitnemSection[]): NitnemSection[] {
  let result = applySlotToNitnemSections(baseSections, 'slot-1-nitnem');
  result = applySlotToNitnemSections(result, 'slot-9-kar-nainon', ['kar-nainon', 'kar nainon', 'नैनों']);
  result = applySlotToNitnemSections(result, 'slot-10-santo-shabdai', ['santo-shabdai', 'santo shabdai', 'शबदई']);
  return result;
}

export function getInjectedSakhis(): Sakhi[] {
  const sakhiSlotIds: AdminGranthSlotId[] = ['slot-2-sakhi', 'slot-13-daily-sakhi'];
  const sakhis: Sakhi[] = [];
  let seq = 9001;

  for (const slotId of sakhiSlotIds) {
    const slotNum = slotId === 'slot-2-sakhi' ? 2 : 13;
    const deletedSet = new Set(getSlotDeletedIds(slotNum));
    if (deletedSet.has(RAW_CLEARED_TOMBSTONE)) continue;
    const chapters = getInjectedGranthChapters(slotId);
    if (!chapters) continue;
    chapters.forEach((ch, cIdx) => {
      if (isRawItemDeleted({ id: ch.id, sectionId: ch.sectionId, title: ch.title?.hi }, deletedSet, slotId, cIdx)) return;
      ch.verses.forEach((v, vIdx) => {
        if (isRawItemDeleted({ id: String(v.id), title: v.lines?.hi?.[0] || '' }, deletedSet, slotId, vIdx)) return;
        const numId = typeof v.id === 'number' ? v.id : seq++;
        const cleanLines = (arr: string[]) => arr.map((l) => stripSmartPasteTags(l)).filter(Boolean);
        sakhis.push({
          id: `injected-sakhi-${slotId}-${numId}`,
          number: numId,
          grantha: 'Sakhi Sangrah',
          category: ch.id || 'shabd-ko-ang',
          categoryTitle: {
            hi: stripSmartPasteTags(ch.title.hi),
            pb: stripSmartPasteTags(ch.title.pb),
            en: stripSmartPasteTags(ch.title.en),
          },
          text: {
            hi: cleanLines(v.lines.hi).join('\n'),
            pb: cleanLines(v.lines.pb).join('\n'),
            en: cleanLines(v.lines.en).join('\n'),
          },
          transliteration: cleanLines(v.lines.en).join(' '),
          bhavarth: {
            hi: stripSmartPasteTags(v.bhavarth?.hi || ch.description.hi || ''),
            pb: stripSmartPasteTags(v.bhavarth?.pb || ch.description.pb || ''),
            en: stripSmartPasteTags(v.bhavarth?.en || ch.description.en || ''),
          },
          wordMeanings: {
            hi: v.shabdarth?.hi || [],
            pb: v.shabdarth?.pb || [],
            en: v.shabdarth?.en || [],
          },
          contemplation: v.contemplation || {
            hi: 'इस पावन वाणी पर शांत चित्त से अंतर्मन में विचार करें।',
            pb: 'ਇਸ ਪਾਵਨ ਬਾਣੀ ਉੱਤੇ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਵਿਚਾਰ ਕਰੋ।',
            en: 'Contemplate quietly on this sacred verse within.',
          },
          practicalApplication: v.practicalApplication,
          samarpanPrayer: v.samarpanPrayer,
          contextNote: ch.description,
        });
      });
    });
  }

  return sakhis;
}

/**
 * Merges injected Sakhis (Slot #13 & Slot #2) with base Sakhis while applying
 * Slot #13 admin overrides and deletion tombstones.
 */
export function getResolvedSakhisList(baseSakhis: Sakhi[]): Sakhi[] {
  const builtinDeletedSet = new Set(
    [...getSlotDeletedIds(13), ...getSlotDeletedIds(2)].filter(
      (id) => id !== RAW_CLEARED_TOMBSTONE
    )
  );
  const overrides = {
    ...getSlotBuiltinOverrides(2),
    ...getSlotBuiltinOverrides(13),
  };

  const applyOv = (sakhi: Sakhi): Sakhi => {
    const ov = overrides[sakhi.id];
    if (!ov) return sakhi;
    const ovLines = ov.lines && typeof ov.lines === 'object' ? (ov.lines as Record<string, unknown>) : null;
    const joinClean = (arr: unknown, fb: string) =>
      Array.isArray(arr) && arr.length > 0
        ? arr.map((l) => stripSmartPasteTags(String(l ?? ''))).filter(Boolean).join('\n')
        : fb;
    const resolveLoc = (val: unknown, fb: LocalizedText): LocalizedText => {
      if (!val || typeof val !== 'object' || Array.isArray(val)) return fb;
      const o = val as Record<string, unknown>;
      return {
        hi: stripSmartPasteTags(String(o.hi ?? '')) || fb.hi,
        pb: stripSmartPasteTags(String(o.pb ?? '')) || fb.pb,
        en: stripSmartPasteTags(String(o.en ?? '')) || fb.en,
      };
    };

    return {
      ...sakhi,
      text: ovLines
        ? {
            hi: joinClean(ovLines.hi, sakhi.text.hi),
            pb: joinClean(ovLines.pb, sakhi.text.pb),
            en: joinClean(ovLines.en, sakhi.text.en),
          }
        : sakhi.text,
      bhavarth: resolveLoc(ov.bhavarth, sakhi.bhavarth),
      categoryTitle: resolveLoc(ov.categoryTitle, sakhi.categoryTitle),
      contemplation: resolveLoc(ov.contemplation ?? ov.chintan, sakhi.contemplation),
      practicalApplication: sakhi.practicalApplication
        ? resolveLoc(ov.practicalApplication ?? ov.acharana, sakhi.practicalApplication)
        : undefined,
      samarpanPrayer: sakhi.samarpanPrayer
        ? resolveLoc(ov.samarpanPrayer ?? ov.samarpan, sakhi.samarpanPrayer)
        : undefined,
    };
  };

  const isSakhiDeleted = (s: Sakhi, idx: number): boolean => {
    if (builtinDeletedSet.size === 0) return false;
    const itemProbe: Record<string, unknown> = {
      id: s.id,
      number: s.number,
      title: s.text?.hi?.split('\n')[0] || s.categoryTitle?.hi || '',
    };
    return (
      isRawItemDeleted(itemProbe, builtinDeletedSet, 'slot-13-daily-sakhi', idx) ||
      isRawItemDeleted(itemProbe, builtinDeletedSet, 'slot-2-sakhi', idx)
    );
  };

  const resolvedBase = baseSakhis
    .filter((s, idx) => Boolean(s) && !isSakhiDeleted(s, idx))
    .map(applyOv);

  const injected = getInjectedSakhis().filter((s, idx) => !isSakhiDeleted(s, idx));
  const seen = new Set<string>();
  const combined: Sakhi[] = [];
  for (const s of [...injected, ...resolvedBase]) {
    if (!s.id || seen.has(s.id)) continue;
    seen.add(s.id);
    combined.push(s);
  }
  return combined;
}

function extractSggsRawEntries(parsed: unknown): Record<string, unknown>[] {
  if (!parsed) return [];
  let rawList: unknown[] = [];
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.verses)) rawList = obj.verses;
    else if (Array.isArray(obj.chapters)) rawList = obj.chapters;
    else if (Array.isArray(obj.sections)) rawList = obj.sections;
    else if (Array.isArray(obj.items)) rawList = obj.items;
    else rawList = [obj];
  }

  const flattened: Record<string, unknown>[] = [];
  rawList.forEach((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
    const obj = entry as Record<string, unknown>;
    if (
      Array.isArray(obj.verses) &&
      !obj.moolGurmukhi &&
      !obj.moolDevanagari &&
      !obj.moolRoman &&
      !obj.lines
    ) {
      obj.verses.forEach((v) => {
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          const vObj = v as Record<string, unknown>;
          flattened.push({
            title: obj.title,
            ang: obj.ang,
            chapterNum: obj.chapterNum,
            raag: obj.raag,
            ...vObj,
          });
        }
      });
    } else {
      flattened.push(obj);
    }
  });
  return flattened;
}

function cleanCommentaryTriple(
  raw: unknown,
  fallbackTriple: LocalizedText,
  englishOverride?: string
): LocalizedText {
  const base = raw ? toExplanationLocalizedText(raw, '') : { hi: '', pb: '', en: '' };
  const hasExplicitContent = Boolean(base.hi || base.pb || base.en || (englishOverride && englishOverride.trim()));
  if (!hasExplicitContent) {
    return { ...fallbackTriple };
  }
  const hiRaw = base.hi ? autoCorrectSacredText(base.hi) : fallbackTriple.hi;
  const pbRaw =
    base.pb && base.pb.trim() !== (base.hi || '').trim()
      ? sanitizePunjabiSacredText(base.pb)
      : '';
  const enCandidate =
    englishOverride && englishOverride.trim()
      ? englishOverride.trim()
      : base.en && base.en.trim() && base.en.trim() !== (base.hi || '').trim()
      ? base.en.trim()
      : '';

  return {
    hi: enforceCollectivePronouns(hiRaw, 'hi'),
    pb: pbRaw ? enforceCollectivePronouns(pbRaw, 'pb') : '',
    en: enCandidate ? enforceCollectivePronouns(sanitizeEnglishSacredText(enCandidate), 'en') : '',
  };
}

function normalizeSggsShabdarth(
  raw: unknown
): SggsKabirVerse['shabdarth'] {
  if (!Array.isArray(raw)) return [];
  const items: SggsKabirVerse['shabdarth'] = [];
  raw.forEach((entry) => {
    if (typeof entry === 'string') {
      const idx = entry.indexOf(':');
      if (idx > 0) {
        const word = entry.slice(0, idx).trim();
        const rest = entry.slice(idx + 1).trim();
        const parts = rest.split('|').map((s) => s.trim());
        const meaningHi = autoCorrectSacredText(parts[0] || rest);
        const meaningPb = parts[1] ? sanitizePunjabiSacredText(parts[1]) : '';
        const meaningEn = parts[2] ? sanitizeEnglishSacredText(parts[2]) : '';
        if (word && (meaningHi || meaningPb || meaningEn)) {
          items.push({
            word,
            meaning: {
              hi: meaningHi ? enforceCollectivePronouns(meaningHi, 'hi') : '',
              pb: meaningPb ? enforceCollectivePronouns(meaningPb, 'pb') : '',
              en: meaningEn ? enforceCollectivePronouns(meaningEn, 'en') : '',
            },
          });
        }
      }
      return;
    }
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      const word = String(obj.word ?? obj.term ?? '').trim();
      const wordPb = sanitizePunjabiSacredText(String(obj.wordPb ?? '')).trim();
      const wordEn = sanitizeEnglishSacredText(String(obj.wordEn ?? '')).trim();
      if (!word) return;
      const meaning = cleanCommentaryTriple(obj.meaning ?? obj.arth ?? obj.definition, {
        hi: '',
        pb: '',
        en: '',
      });
      if (meaning.hi || meaning.pb || meaning.en) {
        items.push({
          word,
          ...(wordPb ? { wordPb } : {}),
          ...(wordEn ? { wordEn } : {}),
          meaning,
        });
      }
    }
  });
  return items;
}

function normalizeRawToSggsVerse(
  raw: Record<string, unknown>,
  slotId: AdminGranthSlotId,
  forcedChapterNum: number | null,
  idx: number
): SggsKabirVerse | null {
  // Original scripture lines MUST remain verbatim — no collective pronoun mutation!
  let moolGurmukhi = toStringLines(raw.moolGurmukhi ?? raw.gurmukhiLines);
  let moolDevanagari = toStringLines(raw.moolDevanagari ?? raw.devanagariLines);
  let moolRoman = toStringLines(raw.moolRoman ?? raw.romanLines);

  if (moolGurmukhi.length === 0 && moolDevanagari.length === 0 && moolRoman.length === 0) {
    const legacyLines = extractLocalizedLines(raw);
    if (legacyLines.hi.length > 0 || legacyLines.pb.length > 0 || legacyLines.en.length > 0) {
      moolDevanagari = legacyLines.hi;
      moolGurmukhi = legacyLines.pb;
      moolRoman = legacyLines.en.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));
    }
  }

  if (moolGurmukhi.length === 0 && moolDevanagari.length > 0) {
    moolGurmukhi = moolDevanagari.map((l) => devanagariToGurmukhi(l));
  }
  if (moolDevanagari.length === 0 && moolGurmukhi.length > 0) {
    moolDevanagari = moolGurmukhi.map((l) => gurmukhiToDevanagari(l));
  }
  if (moolRoman.length === 0 && (moolDevanagari.length > 0 || moolGurmukhi.length > 0)) {
    const devBase = moolDevanagari.length > 0 ? moolDevanagari : moolGurmukhi.map((l) => gurmukhiToDevanagari(l));
    moolRoman = devBase.map((l) => devanagariToRoman(l));
  }

  const fallbackExplicitEn = extractExplicitEnglishMeaning(raw);
  if (moolGurmukhi.length === 0 && moolDevanagari.length === 0 && moolRoman.length === 0 && !fallbackExplicitEn) {
    return null;
  }

  const parsedAng = Number(raw.ang);
  const rawChapterNum = typeof raw.chapterNum === 'number' ? raw.chapterNum : forcedChapterNum;
  const resolvedPreMeta = rawChapterNum
    ? SGGS_21_CHAPTERS.find((c) => c.number === rawChapterNum)
    : undefined;

  const provisionalAng =
    Number.isFinite(parsedAng) && parsedAng > 0 ? parsedAng : resolvedPreMeta?.angStart || 323;

  const rawTitle = raw.title ?? raw.name ?? raw.heading;
  const titleBase = rawTitle
    ? toLocalizedText(rawTitle)
    : resolvedPreMeta
    ? {
        hi: `${resolvedPreMeta.title.hi} • पद ${idx + 1}`,
        pb: `${resolvedPreMeta.title.pb} • ਪਦ ${idx + 1}`,
        en: `${resolvedPreMeta.title.en} • Verse ${idx + 1}`,
      }
    : { hi: `पावन वाणी ${idx + 1}`, pb: `ਪਾਵਨ ਬਾਣੀ ${idx + 1}`, en: `Sacred Verse ${idx + 1}` };

  const title: LocalizedText = {
    hi: autoCorrectSacredText(titleBase.hi),
    pb: sanitizePunjabiSacredText(titleBase.pb),
    en: sanitizeEnglishSacredText(titleBase.en),
  };

  const bhavarth = cleanCommentaryTriple(
    raw.bhavarth ?? raw.context ?? raw.meaning ?? raw.saralBhavarth,
    {
      pb: `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਇਸ ਪਾਵਨ ਬਾਣੀ ਰਾਹੀਂ ਸਾਨੂੰ ਸਤਯਨਾਮ ਸਿਮਰਨ ਤੇ ਸੱਚੇ ਆਤਮ-ਬੋਧ ਦਾ ਮਾਰਗ ਦਿਖਾਉਂਦੇ ਹਨ।`,
      hi: `सतगुरु कबीर साहेब इस पावन वाणी के माध्यम से हमें सत्यनाम सुमिरन व सहज आत्म-बोध का मंगलमय मार्ग दिखाते हैं।`,
      en: `Through this sacred hymn, Satguru Kabir Saheb guides us toward inner awakening and steady remembrance of Satyanaam.`,
    },
    fallbackExplicitEn
  );

  const chintan = cleanCommentaryTriple(raw.chintan ?? raw.contemplation, {
    pb: 'ਕੀ ਅਸੀਂ ਆਪਣੀ ਸੁਰਤਿ ਨੂੰ ਬਾਹਰੀ ਭਟਕਣਾ ਤੋਂ ਹਟਾ ਕੇ ਅੰਦਰ ਸਤਯਨਾਮ ਨਾਲ ਜੋੜ ਰਹੇ ਹਾਂ?',
    hi: 'क्या हम अपनी सुरति को बाहरी भटकाव से हटाकर अंतर्मन में सत्यनाम के साथ जोड़ रहे हैं?',
    en: 'Are we turning our awareness inward away from distractions to abide in Satyanaam?',
  });

  const acharana = cleanCommentaryTriple(raw.acharana ?? raw.practicalApplication, {
    pb: 'ਅਸੀਂ ਅੱਜ ਨਿਮਰਤਾ, ਸੱਚ ਅਤੇ ਦਇਆ ਦੇ ਆਚਰਣ ਨਾਲ ਆਪਣਾ ਹਰ ਕਰਮ ਨਿਭਾਈਏ।',
    hi: 'हम आज विनम्रता, सत्य और करुणा के आचरण के साथ अपने सभी कर्तव्य निभाएं।',
    en: 'Let us fulfill all our duties today with humility, truthfulness, and compassion.',
  });

  const samarpan = cleanCommentaryTriple(raw.samarpan ?? raw.samarpanPrayer, {
    pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਦਾ ਆਪਣੇ ਪਾਵਨ ਸਤਯਨਾਮ ਦਾ ਆਸਰਾ ਬਖਸ਼ੋ।',
    hi: 'हे सतगुरु कबीर साहेब! हमें सदा अपने पावन सत्यनाम का पावन आश्रय प्रदान करें।',
    en: 'O Satguru Kabir Saheb! Always bless us with shelter in Your sacred Satyanaam.',
  });

  const validCats: SggsKabirVerse['category'][] = ['salok', 'shabad', 'bavan-akhari', 'dialogue'];
  const rawCat = typeof raw.category === 'string' && validCats.includes(raw.category as any)
    ? (raw.category as SggsKabirVerse['category'])
    : undefined;

  const tempVerse: SggsKabirVerse = {
    id: String(raw.id || `${slotId}-v-${idx + 1}`),
    category: rawCat || resolvedPreMeta?.defaultCategory || 'shabad',
    ...(rawChapterNum ? { chapterNum: rawChapterNum } : {}),
    raag: typeof raw.raag === 'string' && raw.raag.trim() ? raw.raag.trim() : resolvedPreMeta?.title.pb,
    ang: provisionalAng,
    title,
    moolGurmukhi,
    moolDevanagari,
    moolRoman,
    shabdarth: normalizeSggsShabdarth(raw.shabdarth),
    bhavarth,
    chintan,
    acharana,
    samarpan,
    sggsReference:
      typeof raw.sggsReference === 'string' && raw.sggsReference.trim()
        ? sanitizeEnglishSacredText(raw.sggsReference.trim())
        : `Sri Guru Granth Sahib Ji • Ang ${provisionalAng}${
            resolvedPreMeta ? ` • ${resolvedPreMeta.title.en}` : ''
          }`,
  };

  const finalChapterNum = forcedChapterNum ?? resolveVerseChapterNumber(tempVerse) ?? undefined;
  const finalMeta = finalChapterNum ? SGGS_21_CHAPTERS.find((c) => c.number === finalChapterNum) : undefined;

  return {
    ...tempVerse,
    ...(finalChapterNum ? { chapterNum: finalChapterNum } : {}),
    category: rawCat || finalMeta?.defaultCategory || tempVerse.category,
    raag: tempVerse.raag || finalMeta?.title.pb,
  };
}

export function getInjectedSggsVerses(): SggsKabirVerse[] {
  const result: SggsKabirVerse[] = [];
  const seenIds = new Set<string>();
  const deletedSet = new Set(getSlotDeletedIds(8));
  if (deletedSet.has(RAW_CLEARED_TOMBSTONE)) return [];

  const appendFromSlot = (slotId: AdminGranthSlotId, forcedChapterNum: number | null) => {
    const parsed = getSlotParsedData(slotId);
    if (!parsed) return;
    const rawEntries = sortItemsAscending(extractSggsRawEntries(parsed));
    rawEntries.forEach((raw, idx) => {
      if (isRawItemDeleted(raw, deletedSet, 'slot-8-sggs', idx)) return;
      const normalized = normalizeRawToSggsVerse(raw, slotId, forcedChapterNum, idx);
      if (!normalized || deletedSet.has(normalized.id)) return;
      let uniqueId = normalized.id;
      if (seenIds.has(uniqueId)) {
        uniqueId = `${slotId}-${idx + 1}-${uniqueId}`;
      }
      seenIds.add(uniqueId);
      result.push({ ...normalized, id: uniqueId });
    });
  };

  // Canonical Slot #8 (contains all admin-uploaded & migrated SGGS chapters)
  appendFromSlot('slot-8-sggs', null);

  return result;
}

export function getLoadedInjectedPanelsForView(view: AppView): InjectedViewPanelData[] {
  const matchingSlots = ADMIN_GRANTH_SLOTS.filter(
    (slot) => slot.targetViews.includes(view) && !slot.nativeReaderHandled
  );

  const panels: InjectedViewPanelData[] = [];
  for (const slot of matchingSlots) {
    const status = getSlotStatus(slot.id);
    if (!status.loaded) continue;

    const deletedSet = new Set(getSlotDeletedIds(slot.slotNumber));
    const chapters = getInjectedGranthChapters(slot.id);
    if (!chapters || chapters.length === 0) continue;

    const entries: InjectedCardEntry[] = [];
    chapters.forEach((ch, cIdx) => {
      if (ch.id && deletedSet.has(ch.id)) return;
      ch.verses.forEach((v, vIdx) => {
        if (v.id && deletedSet.has(String(v.id))) return;
        const cleanContext = v.bhavarth || (ch.description.hi !== ch.title.hi ? ch.description : undefined);
        entries.push({
          id: `${slot.id}-${cIdx}-${vIdx}`,
          title: {
            hi: stripSmartPasteTags(ch.title.hi),
            pb: stripSmartPasteTags(ch.title.pb),
            en: stripSmartPasteTags(ch.title.en),
          },
          lines: {
            hi: v.lines.hi.map((l) => stripSmartPasteTags(l)).filter(Boolean),
            pb: v.lines.pb.map((l) => stripSmartPasteTags(l)).filter(Boolean),
            en: v.lines.en.map((l) => stripSmartPasteTags(l)).filter(Boolean),
          },
          ...(cleanContext
            ? {
                context: {
                  hi: stripSmartPasteTags(cleanContext.hi),
                  pb: stripSmartPasteTags(cleanContext.pb),
                  en: stripSmartPasteTags(cleanContext.en),
                },
              }
            : {}),
        });
      });
    });

    if (entries.length > 0) {
      panels.push({ slot, status, entries });
    }
  }

  return panels;
}
