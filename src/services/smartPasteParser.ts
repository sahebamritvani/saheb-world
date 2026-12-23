import {
  ADMIN_GRANTH_SLOTS,
  AdminGranthSlotId,
  getNitnemCompositeKey,
  getScopeFromCategoryId,
  getSlotRawJson,
  inferNitnemScopeForEntry,
  injectSlotJson,
  sortItemsAscending,
  toAsciiDigits,
} from './adminSlotInjectorStore';
import {
  Slot33SubMode,
  getTemplateTypeForSlot,
  purifyCommentaryText,
  strictNumericalCompare,
} from '../utils/sahebDataStore';
import {
  autoCorrectSacredText,
  devanagariToGurmukhi,
  devanagariToRoman,
  enforceCollectivePronouns,
  gurmukhiToDevanagari,
  sanitizeEnglishSacredText,
  sanitizePunjabiSacredText,
  stripSmartPasteTags,
} from '../utils/textSanitizer';
import { SGGS_21_CHAPTERS } from '../data/sggsKabirMetadata';
import {
  UlatbansiSlot6Item,
  compileSlot6ItemsToJson,
  parseSlot6RawToItems,
  purifyUlatbansiCommentary,
  purifyUlatbansiSacredSpelling,
} from './ulatbansiSlot6Store';
import { mapCloudinaryToLocalAsset, isValidVideoMediaUrl } from './offlineMediaStore';
import { getNoPasteSourceNote } from './smartPasteTemplates';

export interface SmartPasteBlockResult {
  slotId: AdminGranthSlotId;
  titleHi: string;
  order?: number;
}

export interface SmartPasteExecutionResult {
  ok: boolean;
  savedCount: number;
  slotsTouched: AdminGranthSlotId[];
  summaryHi: string;
  errorHi?: string;
}

export interface SmartPasteSlotMismatchInfo {
  hasMismatch: boolean;
  selectedSlotNumber: number;
  selectedSlotId: AdminGranthSlotId;
  mismatchedSlots: Array<{ slotNumber: number; slotId: AdminGranthSlotId; label: string }>;
  totalBlocks: number;
}

export interface SmartPasteChapterConflictItem {
  slotNumber: number;
  slotId: AdminGranthSlotId;
  chapterNumber: number;
  existingTitle: string;
  suggestedChapterNumber: number;
  blockLabel: string;
}

export interface SmartPasteChapterConflictInfo {
  hasConflicts: boolean;
  conflicts: SmartPasteChapterConflictItem[];
}

interface ParsedBlockData {
  fields: Record<string, string>;
  orderedTurns: Array<{ key: string; value: string }>;
  rawBlock: string;
}

const MULTILINE_TAG_KEYS = new Set([
  'GURMUKHI',
  'DEVANAGARI',
  'MOOL_VANI',
  'ROMAN',
  'VERSE_PAIRS',
  'LINES',
  'BODY',
  'BODY_HI',
  'BODY_PA',
  'BODY_PB',
  'BODY_EN',
  'TEXT',
  'TEXT_HI',
  'TEXT_PA',
  'TEXT_PB',
  'TEXT_EN',
  'SHABDARTH',
  'SHABDARTH_HI',
  'SHABDARTH_PA',
  'SHABDARTH_PB',
  'SHABDARTH_EN',
  'GLOSSARY',
  'BHAVARTH',
  'BHAVARTH_HI',
  'BHAVARTH_PA',
  'BHAVARTH_PB',
  'BHAVARTH_EN',
  'SARAL_BHAVARTH',
  'SARAL_BHAVARTH_HI',
  'SARAL_BHAVARTH_PA',
  'SARAL_BHAVARTH_PB',
  'SARAL_BHAVARTH_EN',
  'JEEVAN_SANDESH',
  'JEEVAN_SANDESH_HI',
  'JEEVAN_SANDESH_PA',
  'JEEVAN_SANDESH_PB',
  'JEEVAN_SANDESH_EN',
  'CHINTAN',
  'CHINTAN_HI',
  'CHINTAN_PA',
  'CHINTAN_PB',
  'CHINTAN_EN',
  'CONTEMPLATION',
  'ACHARAN',
  'ACHARAN_HI',
  'ACHARAN_PA',
  'ACHARAN_PB',
  'ACHARAN_EN',
  'ACHARANA',
  'ACHARANA_HI',
  'ACHARANA_PA',
  'ACHARANA_PB',
  'ACHARANA_EN',
  'PRACTICAL',
  'SAMARPAN',
  'SAMARPAN_HI',
  'SAMARPAN_PA',
  'SAMARPAN_PB',
  'SAMARPAN_EN',
  'PRAYER',
  'ENGLISH',
  'ENGLISH_TRANSLATION',
  'PRASANG',
  'PRASANG_HI',
  'PRASANG_PA',
  'PRASANG_PB',
  'PRASANG_EN',
  'JIGYASA',
  'SATGURU_VANI',
  'DOHA',
  'DEEP_INSIGHT',
  'DAILY_DISCIPLINE',
  'NOTE',
  'NOTE_HI',
  'NOTE_PA',
  'NOTE_PB',
  'NOTE_EN',
  'EXPLANATION',
  'EXPLANATION_HI',
  'EXPLANATION_PA',
  'EXPLANATION_PB',
  'EXPLANATION_EN',
  'STEP_1_MOOL_VANI',
  'STEP_1_ARTH_HI',
  'STEP_1_ARTH_PA',
  'STEP_1_ARTH_PB',
  'STEP_1_ARTH_EN',
  'STEP_1_PATH_VIDHI_HI',
  'STEP_2_SANDARBH_HI',
  'STEP_2_SANDARBH_PA',
  'STEP_2_SANDARBH_PB',
  'STEP_2_SANDARBH_EN',
  'STEP_3_SHABDARTH',
  'STEP_4_BHAVARTH_HI',
  'STEP_4_PRERNA_HI',
  'STEP_4_MANTHAN_HI',
  'STEP_5_QUIZ',
  'STEP_6_RAHASYA_HI',
  'STEP_6_NISHKARSH_HI',
  'STEP_7_SHIKSHA_HI',
  'STEP_8_SAMANANTAR',
  'STEP_9_CHINTAN_HI',
  'STEP_10_DHYAN_HI',
  'STEP_11_AASHIRVAD_HI',
  'STEP_11_SANKALP_HI',
  'RITUAL_STEPS',
  'RITUAL_STEPS_HI',
  'RITUAL_STEPS_PA',
  'RITUAL_STEPS_PB',
  'RITUAL_STEPS_EN',
  'KATHA',
  'KATHA_HI',
  'KATHA_PA',
  'KATHA_PB',
  'KATHA_EN',
  'BAL_SANKALP',
  'BAL_SANKALP_HI',
  'BAL_SANKALP_PA',
  'BAL_SANKALP_PB',
  'BAL_SANKALP_EN',
]);

const COLON_KEY_REGEX =
  /^(SLOT|TARGET_SLOT|SOURCE_SLOT|SOURCE_KEY|SUB_TYPE|AGE_GROUP|RITUAL_STEPS|RITUAL_STEPS_HI|RITUAL_STEPS_PA|RITUAL_STEPS_PB|RITUAL_STEPS_EN|KATHA|KATHA_HI|KATHA_PA|KATHA_PB|KATHA_EN|BAL_SANKALP|BAL_SANKALP_HI|BAL_SANKALP_PA|BAL_SANKALP_PB|BAL_SANKALP_EN|ANG|ANG_NAME|ORDER|INDEX|NUM|SECTION|SECTION_ID|CHAPTER|RAAG|REALM|RULE|VANSH|SAKHI_NO|GRANTH|PRAKATYA|CHADAR_TILAK|SATLOK_GAMAN|SHABAD_NO|TITLE|TITLE_HI|TITLE_PA|TITLE_PB|TITLE_EN|NAME|NAME_HI|NAME_PA|NAME_PB|NAME_EN|GADDI|GADDI_HI|GADDI_PA|GADDI_PB|GADDI_EN|NOTE|NOTE_HI|NOTE_PA|NOTE_PB|NOTE_EN|GURMUKHI|DEVANAGARI|MOOL_VANI|VERSE_PAIRS|LINES|ROMAN|BODY|BODY_HI|BODY_PA|BODY_PB|BODY_EN|TEXT|TEXT_HI|TEXT_PA|TEXT_PB|TEXT_EN|SHABDARTH|SHABDARTH_HI|SHABDARTH_PA|SHABDARTH_PB|SHABDARTH_EN|GLOSSARY|BHAVARTH|BHAVARTH_HI|BHAVARTH_PA|BHAVARTH_PB|BHAVARTH_EN|SARAL_BHAVARTH|SARAL_BHAVARTH_HI|SARAL_BHAVARTH_PA|SARAL_BHAVARTH_PB|SARAL_BHAVARTH_EN|JEEVAN_SANDESH|JEEVAN_SANDESH_HI|JEEVAN_SANDESH_PA|JEEVAN_SANDESH_PB|JEEVAN_SANDESH_EN|CHINTAN|CHINTAN_HI|CHINTAN_PA|CHINTAN_PB|CHINTAN_EN|CONTEMPLATION|ACHARAN|ACHARAN_HI|ACHARAN_PA|ACHARAN_PB|ACHARAN_EN|ACHARANA|ACHARANA_HI|ACHARANA_PA|ACHARANA_PB|ACHARANA_EN|PRACTICAL|SAMARPAN|SAMARPAN_HI|SAMARPAN_PA|SAMARPAN_PB|SAMARPAN_EN|PRAYER|ENGLISH|ENGLISH_TRANSLATION|PRASANG|PRASANG_HI|PRASANG_PA|PRASANG_PB|PRASANG_EN|JIGYASA|SATGURU_VANI|DOHA|DEEP_INSIGHT|DAILY_DISCIPLINE|OUTWARD|INWARD|SADHANA|QUESTION|QUESTION_HI|QUESTION_PA|QUESTION_PB|QUESTION_EN|OPTIONS|OPTIONS_HI|OPTIONS_PA|OPTIONS_PB|OPTIONS_EN|ANSWER_INDEX|ANSWER|EXPLANATION|EXPLANATION_HI|EXPLANATION_PA|EXPLANATION_PB|EXPLANATION_EN|STEP_1_MOOL_VANI|STEP_1_ARTH_HI|STEP_1_ARTH_PA|STEP_1_ARTH_PB|STEP_1_ARTH_EN|STEP_1_PATH_VIDHI_HI|STEP_2_SANDARBH_HI|STEP_2_SANDARBH_PA|STEP_2_SANDARBH_PB|STEP_2_SANDARBH_EN|STEP_3_SHABDARTH|STEP_4_BHAVARTH_HI|STEP_4_PRERNA_HI|STEP_4_MANTHAN_HI|STEP_5_QUIZ|STEP_6_RAHASYA_HI|STEP_6_NISHKARSH_HI|STEP_7_SHIKSHA_HI|STEP_8_SAMANANTAR|STEP_9_CHINTAN_HI|STEP_10_DHYAN_HI|STEP_11_AASHIRVAD_HI|STEP_11_SANKALP_HI|MEDIA_TYPE|MEDIA_URL|IMAGE_URL|VIDEO_URL|AUDIO_URL|URL|TAGS|SPEAKER|DURATION|CATEGORY|CAPTION|CAPTION_HI|CAPTION_PA|CAPTION_PB|CAPTION_EN|SUBTITLE|SUBTITLE_HI|SUBTITLE_PA|SUBTITLE_PB|SUBTITLE_EN|DESCRIPTION|DESCRIPTION_HI|DESCRIPTION_PA|DESCRIPTION_PB|DESCRIPTION_EN)\s*:\s*(.*)$/i;

function normalizeFallbackSlot(fallbackSlotId: AdminGranthSlotId): {
  slotId: AdminGranthSlotId;
  sggsChapterNum?: number;
} {
  if (fallbackSlotId.startsWith('slot-sggs-')) {
    const n = Number(fallbackSlotId.replace('slot-sggs-', ''));
    return {
      slotId: 'slot-8-sggs',
      sggsChapterNum: Number.isFinite(n) && n >= 1 && n <= 21 ? n : 1,
    };
  }
  return { slotId: fallbackSlotId };
}

function resolveSmartSlotId(
  rawHint: string,
  fallbackSlotId: AdminGranthSlotId
): { slotId: AdminGranthSlotId; sggsChapterNum?: number } {
  const normalizedFallback = normalizeFallbackSlot(fallbackSlotId);
  const hint = rawHint.trim();
  if (!hint) return normalizedFallback;

  const lower = hint.toLowerCase();

  const legacySggsIdMatch = lower.match(/^slot-sggs-(\d{1,2})$/);
  if (legacySggsIdMatch) {
    const chNum = Number(legacySggsIdMatch[1]);
    return {
      slotId: 'slot-8-sggs',
      sggsChapterNum: Number.isFinite(chNum) && chNum >= 1 && chNum <= 21 ? chNum : 1,
    };
  }

  const sggsMatch = toAsciiDigits(lower).match(/sggs\s*#?\s*(\d{1,2})/);
  if (sggsMatch) {
    const chNum = Number(sggsMatch[1]);
    const chSlot = SGGS_21_CHAPTERS.find((c) => c.number === chNum);
    return {
      slotId: 'slot-8-sggs',
      sggsChapterNum: chSlot ? chSlot.number : 1,
    };
  }

  const exactId = ADMIN_GRANTH_SLOTS.find((s) => s.id.toLowerCase() === lower);
  if (exactId) return { slotId: exactId.id };

  const numMatch = toAsciiDigits(lower).match(/^(?:slot|स्लॉट)?\s*#?\s*(\d{1,2})\b/);
  if (numMatch) {
    const n = Number(numMatch[1]);
    const byNum = ADMIN_GRANTH_SLOTS.find((s) => s.slotNumber === n);
    if (byNum) return { slotId: byNum.id };
  }

  const byTitle = ADMIN_GRANTH_SLOTS.find(
    (s) =>
      s.label.toLowerCase().includes(lower) ||
      s.title.hi.toLowerCase().includes(lower) ||
      s.title.en.toLowerCase().includes(lower) ||
      s.title.pb.toLowerCase().includes(lower)
  );
  if (byTitle) return { slotId: byTitle.id };

  return normalizedFallback;
}

function parseBlockTags(blockText: string): ParsedBlockData {
  const fields: Record<string, string> = {};
  const orderedTurns: Array<{ key: string; value: string }> = [];
  const lines = blockText.split(/\r?\n/);
  let currentKey = '';
  let buffer: string[] = [];

  const flush = () => {
    if (currentKey) {
      const val = stripSmartPasteTags(buffer.join('\n')).trim();
      if (val) {
        fields[currentKey] = fields[currentKey] ? `${fields[currentKey]}\n${val}` : val;
        if (currentKey === 'JIGYASA' || currentKey === 'SATGURU_VANI') {
          orderedTurns.push({ key: currentKey, value: val });
        }
      }
    }
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    const closeMatch = trimmed.match(/^\[\/([A-Za-z0-9_ -]+)\]$/);
    if (closeMatch) {
      flush();
      currentKey = '';
      continue;
    }

    const tagMatch = trimmed.match(/^\[([A-Za-z0-9_ -]+)(?::\s*(.*))?\]$/);
    if (tagMatch) {
      flush();
      currentKey = tagMatch[1].trim().toUpperCase().replace(/[\s-]+/g, '_');
      if (tagMatch[2] && tagMatch[2].trim()) {
        const cleanedInline = stripSmartPasteTags(tagMatch[2]).trim();
        if (cleanedInline) buffer.push(cleanedInline);
      }
      continue;
    }

    const colonMatch = trimmed.match(COLON_KEY_REGEX);
    if (colonMatch && !MULTILINE_TAG_KEYS.has(currentKey)) {
      flush();
      currentKey = colonMatch[1].trim().toUpperCase();
      if (colonMatch[2] && colonMatch[2].trim()) {
        const cleanedInline = stripSmartPasteTags(colonMatch[2]).trim();
        if (cleanedInline) buffer.push(cleanedInline);
      }
      continue;
    }

    if (!currentKey && trimmed) {
      if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
        continue;
      }
      currentKey = 'RAW_BODY';
    }
    buffer.push(line);
  }
  flush();

  return { fields, orderedTurns, rawBlock: blockText };
}

export function splitSmartPasteRawBlocks(rawText: string): string[] {
  const cleaned = (rawText || '').trim();
  if (!cleaned) return [];

  const majorChunks = cleaned
    .split(/^\s*(?:===NEXT===|---NEXT---)\s*$/im)
    .map((b) => b.trim())
    .filter(Boolean);

  const finalBlocks: string[] = [];

  for (const chunk of majorChunks) {
    const subBlocks = chunk
      .split(/(?:^|\r?\n)(?=\s*\[(?:SLOT|TARGET_SLOT)\s*:)/i)
      .map((s) => s.trim())
      .filter((s) => {
        if (!s) return false;
        const nonComment = s
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'));
        return nonComment.length > 0;
      });

    if (subBlocks.length > 0) {
      finalBlocks.push(...subBlocks);
    } else {
      const nonComment = chunk
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'));
      if (nonComment.length > 0) {
        finalBlocks.push(chunk);
      }
    }
  }

  return finalBlocks;
}

export function inspectSmartPasteSlotMismatches(
  rawText: string,
  selectedSlotId: AdminGranthSlotId
): SmartPasteSlotMismatchInfo {
  const normalizedFallback = normalizeFallbackSlot(selectedSlotId);
  const selectedMeta =
    ADMIN_GRANTH_SLOTS.find((s) => s.id === normalizedFallback.slotId) || ADMIN_GRANTH_SLOTS[0];

  const cleaned = (rawText || '').trim();
  if (!cleaned) {
    return {
      hasMismatch: false,
      selectedSlotNumber: selectedMeta.slotNumber,
      selectedSlotId: selectedMeta.id,
      mismatchedSlots: [],
      totalBlocks: 0,
    };
  }

  const rawBlocks = splitSmartPasteRawBlocks(cleaned);

  const mismatchMap = new Map<AdminGranthSlotId, { slotNumber: number; slotId: AdminGranthSlotId; label: string }>();

  rawBlocks.forEach((blk) => {
    const { fields } = parseBlockTags(blk);
    const slotHint = (fields.SLOT || fields.TARGET_SLOT || '').trim();
    if (!slotHint) return;
    const resolved = resolveSmartSlotId(slotHint, selectedMeta.id);
    if (resolved.slotId !== selectedMeta.id) {
      const targetMeta = ADMIN_GRANTH_SLOTS.find((s) => s.id === resolved.slotId);
      if (targetMeta) {
        mismatchMap.set(targetMeta.id, {
          slotNumber: targetMeta.slotNumber,
          slotId: targetMeta.id,
          label: targetMeta.label,
        });
      }
    }
  });

  const mismatchedSlots = Array.from(mismatchMap.values());
  return {
    hasMismatch: mismatchedSlots.length > 0,
    selectedSlotNumber: selectedMeta.slotNumber,
    selectedSlotId: selectedMeta.id,
    mismatchedSlots,
    totalBlocks: rawBlocks.length,
  };
}

function parseExistingSlotItemsArray(existingRaw: string): Record<string, unknown>[] {
  try {
    if (!existingRaw || !existingRaw.trim()) return [];
    const p = JSON.parse(existingRaw);
    if (Array.isArray(p)) return p as Record<string, unknown>[];
    if (p && typeof p === 'object') {
      const po = p as Record<string, unknown>;
      if (Array.isArray(po.chapters)) return po.chapters as Record<string, unknown>[];
      if (Array.isArray(po.sections)) return po.sections as Record<string, unknown>[];
      if (Array.isArray(po.verses)) return po.verses as Record<string, unknown>[];
      if (Array.isArray(po.items)) return po.items as Record<string, unknown>[];
      return [po];
    }
  } catch {}
  return [];
}

function extractItemTitleText(it: Record<string, unknown>): string {
  const t = it.title;
  if (typeof t === 'string' && t.trim()) return stripSmartPasteTags(t).trim();
  if (t && typeof t === 'object') {
    const o = t as Record<string, unknown>;
    const val = o.hi || o.en || o.pb || '';
    if (typeof val === 'string' && val.trim()) return stripSmartPasteTags(val).trim();
  }
  const tHi = it.titleHi;
  if (typeof tHi === 'string' && tHi.trim()) return stripSmartPasteTags(tHi).trim();
  return '';
}

function extractItemChapterOrOrder(it: Record<string, unknown>, tType: string, isSlot6: boolean): number {
  if (isSlot6) return Number(it.number || 0) || 0;
  if (tType === 'sggs_shabad') return Number(it.chapterNum ?? it.chapterNumber ?? it.chapter ?? 0) || 0;
  if (tType === 'rehatnama') return Number(it.ruleNumber ?? it.chapterNumber ?? it.order ?? 0) || 0;
  if (tType === 'acharya_parampara') return Number(it.vanshNumber ?? it.chapterNumber ?? it.order ?? 0) || 0;
  if (tType === 'sakhi_11step') return Number(it.sakhiNumber ?? it.chapterNumber ?? it.order ?? 0) || 0;
  return (
    Number(it.chapterNumber ?? it.chapter ?? it.order ?? it.orderNumber ?? it.number ?? 0) || 0
  );
}

function extractBlockExplicitChapterNum(fields: Record<string, string>, tType: string, isSlot6: boolean): number {
  const raw = isSlot6
    ? fields.ORDER || fields.NUM || fields.INDEX || ''
    : tType === 'sggs_shabad'
    ? fields.CHAPTER || fields.CHAPTER_NUM || fields.CHAPTER_NUMBER || fields.CH || fields.ADHYAY || ''
    : tType === 'rehatnama'
    ? fields.RULE || fields.RULE_NUM || fields.CHAPTER || fields.ORDER || fields.NUM || ''
    : tType === 'acharya_parampara'
    ? fields.VANSH || fields.CHAPTER || fields.ORDER || fields.NUM || ''
    : tType === 'sakhi_11step'
    ? fields.SAKHI || fields.SAKHI_NUM || fields.CHAPTER || fields.ORDER || fields.NUM || ''
    : fields.CHAPTER ||
      fields.CHAPTER_NUM ||
      fields.CHAPTER_NUMBER ||
      fields.CH ||
      fields.ADHYAY ||
      fields.ORDER ||
      fields.NUM ||
      fields.INDEX ||
      '';
  const parsed = Number(toAsciiDigits(String(raw || '').trim()));
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

export function inspectSmartPasteChapterConflicts(
  rawText: string,
  selectedSlotId: AdminGranthSlotId,
  options?: {
    forceTargetSlot?: boolean;
    slot33SubMode?: Slot33SubMode;
  }
): SmartPasteChapterConflictInfo {
  const cleaned = (rawText || '').trim();
  if (!cleaned) return { hasConflicts: false, conflicts: [] };

  const rawBlocks = splitSmartPasteRawBlocks(cleaned);
  if (rawBlocks.length === 0) return { hasConflicts: false, conflicts: [] };

  const grouped = new Map<AdminGranthSlotId, ParsedBlockData[]>();
  rawBlocks.forEach((blk) => {
    const parsed = parseBlockTags(blk);
    const slotHint = parsed.fields.SLOT || parsed.fields.TARGET_SLOT || '';
    const resolved = options?.forceTargetSlot
      ? normalizeFallbackSlot(selectedSlotId)
      : resolveSmartSlotId(slotHint, selectedSlotId);
    if (!grouped.has(resolved.slotId)) grouped.set(resolved.slotId, []);
    grouped.get(resolved.slotId)!.push(parsed);
  });

  const conflicts: SmartPasteChapterConflictItem[] = [];

  for (const [slotId, blocks] of grouped.entries()) {
    const slotMeta = ADMIN_GRANTH_SLOTS.find((s) => s.id === slotId);
    const slotNumber = slotMeta?.slotNumber || 1;
    const tType = getTemplateTypeForSlot(slotNumber, options?.slot33SubMode || 'sakhi_11step');
    if (tType === 'no_paste' || tType === 'quiz' || tType === 'media') continue;

    const isSlot6 = slotId === 'slot-6-ulatbaasi';
    const existingRaw = getSlotRawJson(slotId);
    const existingItems = isSlot6
      ? (parseSlot6RawToItems(existingRaw) as unknown as Record<string, unknown>[])
      : parseExistingSlotItemsArray(existingRaw);

    if (existingItems.length === 0) continue;

    const usedNumbers = new Set<number>();
    let maxExisting = 0;
    const numToTitle = new Map<number, string>();

    existingItems.forEach((it) => {
      const n = extractItemChapterOrOrder(it, tType, isSlot6);
      if (n > 0) {
        usedNumbers.add(n);
        if (n > maxExisting) maxExisting = n;
        if (!numToTitle.has(n)) {
          numToTitle.set(n, extractItemTitleText(it) || `Chapter #${n}`);
        }
      }
    });

    blocks.forEach((parsed, idx) => {
      const chNum = extractBlockExplicitChapterNum(parsed.fields, tType, isSlot6);
      if (!chNum || !usedNumbers.has(chNum)) {
        if (chNum > 0) {
          usedNumbers.add(chNum);
          if (chNum > maxExisting) maxExisting = chNum;
        }
        return;
      }
      let nextFree = maxExisting + 1;
      while (usedNumbers.has(nextFree)) nextFree++;
      usedNumbers.add(nextFree);
      if (nextFree > maxExisting) maxExisting = nextFree;

      const blockLabel =
        stripSmartPasteTags(
          parsed.fields.TITLE_HI || parsed.fields.TITLE || parsed.fields.TITLE_EN || `Block #${idx + 1}`
        ).trim() || `Block #${idx + 1}`;

      conflicts.push({
        slotNumber,
        slotId,
        chapterNumber: chNum,
        existingTitle: numToTitle.get(chNum) || `Chapter #${chNum}`,
        suggestedChapterNumber: nextFree,
        blockLabel,
      });
    });
  }

  return {
    hasConflicts: conflicts.length > 0,
    conflicts,
  };
}

// ---------------------------------------------------------------------------
// Strict Commentary Purifiers (NEVER call on verbatim scripture lines)
// ---------------------------------------------------------------------------

function normCommentaryHi(raw: string): string {
  const clean = stripSmartPasteTags(raw).trim();
  if (!clean) return '';
  return purifyCommentaryText(enforceCollectivePronouns(autoCorrectSacredText(clean), 'hi'), 'hi');
}

function normCommentaryPb(raw: string): string {
  const clean = stripSmartPasteTags(raw).trim();
  if (!clean) return '';
  return purifyCommentaryText(enforceCollectivePronouns(sanitizePunjabiSacredText(clean), 'pb'), 'pb');
}

function normCommentaryEn(raw: string): string {
  const clean = stripSmartPasteTags(raw).trim();
  if (!clean) return '';
  return purifyCommentaryText(enforceCollectivePronouns(sanitizeEnglishSacredText(clean), 'en'), 'en');
}

function isSacredWrapperLine(line: string): boolean {
  const cleaned = line.replace(/[🌹🙏\s।|]+/g, '').trim().toLowerCase();
  return (
    cleaned === 'सत्यनाम' ||
    cleaned === 'ਸਤਯਨਾਮ' ||
    cleaned === 'satyanaam' ||
    cleaned === 'साहेबबंदगीसाहेब' ||
    cleaned === 'ਸਾਹੇਬਬੰਦਗੀਸਾਹੇਬ' ||
    cleaned === 'sahebbandagisaheb'
  );
}

function splitVerbatimLines(raw: string): string[] {
  return stripSmartPasteTags(raw || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => Boolean(l) && !isSacredWrapperLine(l));
}

function parseVersePairsBlock(
  raw: string,
  baseId: string
): Array<{
  id: string;
  type: 'vandana';
  lines: { hi: string[]; pb: string[]; en: string[] };
  bhavarth?: { hi: string; pb: string; en: string };
  englishTranslation?: string;
}> {
  const cleanRaw = stripSmartPasteTags(raw || '');
  if (!cleanRaw.trim()) return [];

  const rows = cleanRaw.split(/\r?\n/);
  const result: Array<{
    id: string;
    type: 'vandana';
    lines: { hi: string[]; pb: string[]; en: string[] };
    bhavarth?: { hi: string; pb: string; en: string };
    englishTranslation?: string;
  }> = [];

  let curLines: string[] = [];
  let curHiMeaning = '';
  let curPbMeaning = '';
  let curEnMeaning = '';
  let curMeaningLang: 'hi' | 'pb' | 'en' | '' = '';
  let hasStartedMeaning = false;

  const flushStanza = () => {
    const cleanVerseLines = curLines.filter((l) => Boolean(l) && !isSacredWrapperLine(l));
    if (cleanVerseLines.length > 0) {
      const idx = result.length + 1;
      const bhHi = curHiMeaning ? normCommentaryHi(curHiMeaning) : '';
      const bhPb = curPbMeaning ? normCommentaryPb(curPbMeaning) : '';
      const bhEn = curEnMeaning ? normCommentaryEn(curEnMeaning) : '';
      result.push({
        id: `${baseId}_v${idx}`,
        type: 'vandana',
        lines: {
          hi: cleanVerseLines,
          pb: cleanVerseLines.map((l) => devanagariToGurmukhi(l)),
          en: cleanVerseLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l)),
        },
        ...(bhHi || bhPb || bhEn
          ? {
              bhavarth: {
                hi: bhHi || bhEn || bhPb,
                pb: bhPb,
                en: bhEn,
              },
              ...(bhEn ? { englishTranslation: bhEn } : {}),
            }
          : {}),
      });
    }
    curLines = [];
    curHiMeaning = '';
    curPbMeaning = '';
    curEnMeaning = '';
    curMeaningLang = '';
    hasStartedMeaning = false;
  };

  for (const rawRow of rows) {
    const trimmed = rawRow.trim();
    if (!trimmed) {
      if (hasStartedMeaning && curLines.length > 0) {
        flushStanza();
      } else if (curLines.length >= 2) {
        flushStanza();
      }
      continue;
    }

    if (isSacredWrapperLine(trimmed)) {
      continue;
    }

    const meaningMatch = trimmed.match(/^\|\|\s*(HI|PA|PB|EN)\s*:\s*(.*)$/i);
    if (meaningMatch) {
      hasStartedMeaning = true;
      const langKey = meaningMatch[1].toUpperCase();
      const text = meaningMatch[2].trim();
      if (langKey === 'HI') {
        curMeaningLang = 'hi';
        curHiMeaning = curHiMeaning ? `${curHiMeaning} ${text}`.trim() : text;
      } else if (langKey === 'PA' || langKey === 'PB') {
        curMeaningLang = 'pb';
        curPbMeaning = curPbMeaning ? `${curPbMeaning} ${text}`.trim() : text;
      } else {
        curMeaningLang = 'en';
        curEnMeaning = curEnMeaning ? `${curEnMeaning} ${text}`.trim() : text;
      }
      continue;
    }

    // If a new verse line begins after meaning lines were read, flush the previous stanza
    if (hasStartedMeaning && curLines.length > 0) {
      flushStanza();
    }
    curLines.push(trimmed);
  }
  flushStanza();

  return result;
}

function parseSingleLangShabdarthPairs(
  rawText: string,
  lang: 'hi' | 'pb' | 'en'
): Array<{ word: string; meaning: string }> {
  if (!rawText.trim()) return [];
  return rawText
    .split(/\r?\n/)
    .map((line) => stripSmartPasteTags(line).trim())
    .filter(Boolean)
    .map((line) => {
      const colonIdx = line.indexOf(':');
      const dashIdx = line.indexOf(' - ');
      const emDashIdx = line.indexOf('—');
      const sepIdx =
        colonIdx > 0
          ? colonIdx
          : dashIdx > 0
          ? dashIdx
          : emDashIdx > 0
          ? emDashIdx
          : line.indexOf('-');
      if (sepIdx <= 0) return null;
      const sepLen = dashIdx > 0 && sepIdx === dashIdx ? 3 : 1;
      const rawWord = line.slice(0, sepIdx).trim().replace(/^[•*\-\d.)\s]+/, '');
      const rawMeaning = line.slice(sepIdx + sepLen).trim();
      if (!rawWord || !rawMeaning) return null;
      const word =
        lang === 'pb'
          ? normCommentaryPb(rawWord)
          : lang === 'en'
          ? normCommentaryEn(rawWord)
          : normCommentaryHi(rawWord);
      const meaning =
        lang === 'pb'
          ? normCommentaryPb(rawMeaning)
          : lang === 'en'
          ? normCommentaryEn(rawMeaning)
          : normCommentaryHi(rawMeaning);
      return word && meaning ? { word, meaning } : null;
    })
    .filter((x): x is { word: string; meaning: string } => x !== null);
}

function parseShabdarthStructured(fields: Record<string, string>) {
  const shabHiList = parseSingleLangShabdarthPairs(fields.SHABDARTH_HI || fields.GLOSSARY || '', 'hi');
  const shabPbList = parseSingleLangShabdarthPairs(fields.SHABDARTH_PA || fields.SHABDARTH_PB || '', 'pb');
  const shabEnList = parseSingleLangShabdarthPairs(fields.SHABDARTH_EN || '', 'en');

  if (shabHiList.length > 0 || shabPbList.length > 0 || shabEnList.length > 0) {
    return {
      byLang: {
        hi: shabHiList,
        pb: shabPbList,
        en: shabEnList,
      },
      mergedArray: shabHiList.map((h, i) => ({
        word: h.word,
        ...(shabPbList[i]?.word ? { wordPb: shabPbList[i].word } : {}),
        ...(shabEnList[i]?.word ? { wordEn: shabEnList[i].word } : {}),
        meaning: {
          hi: h.meaning,
          pb: shabPbList[i]?.meaning || '',
          en: shabEnList[i]?.meaning || '',
        },
      })),
    };
  }

  const rawFlat = stripSmartPasteTags(fields.SHABDARTH || fields.STEP_3_SHABDARTH || '').trim();
  if (!rawFlat) return { byLang: undefined, mergedArray: [] };

  const lines = rawFlat.includes('|') && !rawFlat.includes('\n')
    ? rawFlat.split('|').map((p) => p.trim()).filter(Boolean)
    : rawFlat.split(/\r?\n/).map((p) => p.trim()).filter(Boolean);

  const pairs = lines
    .map((l) => {
      const i = l.includes(':') ? l.indexOf(':') : l.indexOf('-');
      if (i <= 0) return null;
      const w = normCommentaryHi(l.slice(0, i).trim());
      const rest = l.slice(i + 1).trim();
      const parts = rest.split('|').map((s) => s.trim());
      if (parts.length > 1) {
        return {
          word: w,
          meaning: {
            hi: normCommentaryHi(parts[0] || rest),
            pb: parts[1] ? normCommentaryPb(parts[1]) : '',
            en: parts[2] ? normCommentaryEn(parts[2]) : '',
          },
        };
      }
      return {
        word: w,
        meaning: {
          hi: normCommentaryHi(rest),
          pb: '',
          en: '',
        },
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return {
    byLang:
      pairs.length > 0
        ? {
            hi: pairs.map((p) => ({ word: p.word, meaning: p.meaning.hi })),
            pb: pairs.filter((p) => p.meaning.pb).map((p) => ({ word: p.word, meaning: p.meaning.pb })),
            en: pairs.filter((p) => p.meaning.en).map((p) => ({ word: p.word, meaning: p.meaning.en })),
          }
        : undefined,
    mergedArray: pairs,
  };
}

function parseChapterNumber(fields: Record<string, string>, fallback = 1): number {
  const raw = toAsciiDigits(fields.CHAPTER || fields.SECTION_ID || fields.ANG || '').trim();
  if (!raw) return fallback;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
}

function parseOrderNumber(fields: Record<string, string>, fallback: number): number {
  const num = Number(
    toAsciiDigits(
      fields.ORDER ||
        fields.RULE ||
        fields.VANSH ||
        fields.SAKHI_NO ||
        fields.SHABAD_NO ||
        fields.INDEX ||
        fields.NUM ||
        ''
    )
  );
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : fallback;
}

function buildTitleValue(fields: Record<string, string>, defaultHi: string) {
  const rawHi = stripSmartPasteTags(fields.TITLE_HI || fields.TITLE || fields.NAME_HI || fields.NAME || '').trim();
  const hi = rawHi ? normCommentaryHi(rawHi) : defaultHi;
  const rawPb = stripSmartPasteTags(fields.TITLE_PA || fields.TITLE_PB || fields.NAME_PA || fields.NAME_PB || '').trim();
  const rawEn = stripSmartPasteTags(fields.TITLE_EN || fields.NAME_EN || '').trim();
  const pb = rawPb ? normCommentaryPb(rawPb) : devanagariToGurmukhi(hi);
  const en = rawEn ? normCommentaryEn(rawEn) : hi;
  return {
    hi,
    pb,
    en,
    hasMultilingual: Boolean(rawPb || rawEn),
  };
}

// ---------------------------------------------------------------------------
// Archetype Builders (11 clean archetypes, zero duplicate slot parsers)
// ---------------------------------------------------------------------------

function detectSggsChapterAndShabadNum(
  fields: Record<string, string>,
  blockText: string,
  forcedChapterNum?: number
): { chapterNum: number; shabadNumber: number } {
  const combined = `${fields.CHAPTER || ''} ${fields.RAAG || ''} ${fields.TITLE || ''} ${fields.TITLE_HI || ''} ${fields.TITLE_EN || ''} ${fields.TITLE_PA || ''} ${fields.ANG || ''} ${blockText}`;
  const asciiCombined = toAsciiDigits(combined).toLowerCase();

  let chNum = forcedChapterNum || 1;
  const explicitCh = Number(toAsciiDigits(fields.CHAPTER || ''));
  if (Number.isFinite(explicitCh) && explicitCh >= 1 && explicitCh <= 21) {
    chNum = explicitCh;
  } else {
    const ang = Number(toAsciiDigits(fields.ANG || ''));
    if (Number.isFinite(ang) && ang > 0) {
      if (ang >= 91 && ang <= 93) chNum = 1;
      else if (ang >= 323 && ang <= 340) chNum = 2;
      else if (ang >= 340 && ang <= 343) chNum = 3;
      else if (ang === 343) chNum = 4;
      else if (ang >= 344 && ang <= 345) chNum = 5;
      else if (ang >= 475 && ang <= 484) chNum = 6;
      else if (ang === 524) chNum = 7;
      else if (ang >= 654 && ang <= 656) chNum = 8;
      else if (ang >= 691 && ang <= 692) chNum = 9;
      else if (ang === 727) chNum = 10;
      else if (ang >= 792 && ang <= 793) chNum = 11;
      else if (ang >= 855 && ang <= 858) chNum = 12;
      else if (ang >= 870 && ang <= 873) chNum = 13;
      else if (ang >= 968 && ang <= 972) chNum = 14;
      else if (ang >= 1102 && ang <= 1106) chNum = 15;
      else if (ang >= 1123 && ang <= 1124) chNum = 16;
      else if (ang >= 1157 && ang <= 1162) chNum = 17;
      else if (ang >= 1193 && ang <= 1196) chNum = 18;
      else if (ang >= 1251 && ang <= 1253) chNum = 19;
      else if (ang >= 1349 && ang <= 1351) chNum = 20;
      else if (ang >= 1364 && ang <= 1377) chNum = 21;
    } else if (
      asciiCombined.includes('राग गौड़ी') ||
      asciiCombined.includes('राग गउड़ी') ||
      asciiCombined.includes('गौड़ी') ||
      asciiCombined.includes('गउड़ी') ||
      asciiCombined.includes('gauri')
    ) {
      if (asciiCombined.includes('बावन') || asciiCombined.includes('bavan')) chNum = 3;
      else if (asciiCombined.includes('पंद्रह') || asciiCombined.includes('thiti')) chNum = 4;
      else if (asciiCombined.includes('सत वार') || asciiCombined.includes('vaar')) chNum = 5;
      else chNum = 2;
    } else {
      for (const ch of SGGS_21_CHAPTERS) {
        if (ch.raagAliases.some((alias) => asciiCombined.includes(alias.toLowerCase()))) {
          chNum = ch.number;
          break;
        }
      }
    }
  }

  let shabadNumber = 1;
  const explicitShab = Number(toAsciiDigits(fields.SHABAD_NO || fields.ORDER || fields.INDEX || fields.NUM || ''));
  if (Number.isFinite(explicitShab) && explicitShab > 0) {
    shabadNumber = explicitShab;
  } else {
    const titleMatch = asciiCombined.match(/(?:shabad|शब्द|पद|शबद|#)\s*[:#]?\s*(\d{1,3})/);
    if (titleMatch) {
      shabadNumber = Number(titleMatch[1]);
    } else {
      const numMatch = asciiCombined.match(/\b(\d{1,3})\b/);
      if (numMatch) shabadNumber = Number(numMatch[1]);
    }
  }

  return { chapterNum: chNum, shabadNumber };
}

function buildSggsItemFromFields(
  fields: Record<string, string>,
  slotId: AdminGranthSlotId,
  existingCount: number,
  forcedChapterNum?: number,
  blockText = ''
): Record<string, unknown> {
  const { chapterNum: chNum, shabadNumber } = detectSggsChapterAndShabadNum(fields, blockText, forcedChapterNum);
  const chMeta = SGGS_21_CHAPTERS.find((c) => c.number === chNum) || SGGS_21_CHAPTERS[0];
  const angRaw = Number(toAsciiDigits(fields.ANG || ''));
  const ang = Number.isFinite(angRaw) && angRaw > 0 ? angRaw : chMeta.angStart;
  const order = shabadNumber;

  // Verbatim SGGS scripture lines MUST remain untouched
  let moolDevanagari = splitVerbatimLines(fields.DEVANAGARI || fields.MOOL_VANI || fields.BODY_HI || fields.LINES || fields.RAW_BODY || '');
  let moolGurmukhi = splitVerbatimLines(fields.GURMUKHI || fields.BODY_PA || fields.BODY_PB || '');
  let moolRoman = splitVerbatimLines(fields.ROMAN || fields.BODY_EN || '');

  if (moolDevanagari.length === 0 && moolGurmukhi.length > 0) {
    moolDevanagari = moolGurmukhi.map((l) => gurmukhiToDevanagari(l));
  }
  if (moolGurmukhi.length === 0 && moolDevanagari.length > 0) {
    moolGurmukhi = moolDevanagari.map((l) => devanagariToGurmukhi(l));
  }
  if (moolRoman.length === 0 && moolDevanagari.length > 0) {
    moolRoman = moolDevanagari.map((l) => devanagariToRoman(l));
  }

  const titleObj = buildTitleValue(fields, `${chMeta.title.hi} • पद ${existingCount + 1}`);
  const shab = parseShabdarthStructured(fields);

  const bhHi = normCommentaryHi(fields.BHAVARTH_HI || fields.BHAVARTH || fields.SARAL_BHAVARTH_HI || fields.SARAL_BHAVARTH || '');
  const bhPb = normCommentaryPb(fields.BHAVARTH_PA || fields.BHAVARTH_PB || fields.SARAL_BHAVARTH_PA || fields.SARAL_BHAVARTH_PB || '');
  const bhEn = normCommentaryEn(fields.BHAVARTH_EN || fields.SARAL_BHAVARTH_EN || fields.ENGLISH || fields.ENGLISH_TRANSLATION || '');

  const chHi = normCommentaryHi(fields.CHINTAN_HI || fields.CHINTAN || fields.CONTEMPLATION || '');
  const chPb = normCommentaryPb(fields.CHINTAN_PA || fields.CHINTAN_PB || '');
  const chEn = normCommentaryEn(fields.CHINTAN_EN || '');

  const acHi = normCommentaryHi(fields.ACHARAN_HI || fields.ACHARAN || fields.ACHARANA_HI || fields.ACHARANA || fields.PRACTICAL || '');
  const acPb = normCommentaryPb(fields.ACHARAN_PA || fields.ACHARAN_PB || fields.ACHARANA_PA || fields.ACHARANA_PB || '');
  const acEn = normCommentaryEn(fields.ACHARAN_EN || fields.ACHARANA_EN || '');

  const smHi = normCommentaryHi(fields.SAMARPAN_HI || fields.SAMARPAN || fields.PRAYER || '');
  const smPb = normCommentaryPb(fields.SAMARPAN_PA || fields.SAMARPAN_PB || '');
  const smEn = normCommentaryEn(fields.SAMARPAN_EN || '');

  return {
    id: `${slotId}-smart-${order}-${existingCount + 1}`,
    order,
    orderNumber: order,
    chapterNumber: chNum,
    chapterNum: chNum,
    ang,
    title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
    moolGurmukhi,
    moolDevanagari,
    moolRoman,
    ...(shab.mergedArray.length > 0 ? { shabdarth: shab.mergedArray } : {}),
    ...(bhHi || bhPb || bhEn
      ? {
          bhavarth: {
            hi: bhHi || 'सतगुरु कबीर साहेब सत्यनाम सुमिरन का पावन मार्ग दर्शाते हैं।',
            pb: bhPb,
            en: bhEn || 'Satguru Kabir Saheb reveals the sacred path of Satyanaam remembrance.',
          },
        }
      : {}),
    ...(chHi || chPb || chEn
      ? {
          chintan: {
            hi: chHi,
            pb: chPb,
            en: chEn || 'Are we abiding in Satyanaam with calm inner awareness?',
          },
        }
      : {}),
    ...(acHi || acPb || acEn
      ? {
          acharana: {
            hi: acHi,
            pb: acPb,
            en: acEn || 'Practice humility, truth, and remembrance throughout the day.',
          },
        }
      : {}),
    ...(smHi || smPb || smEn
      ? {
          samarpan: {
            hi: smHi,
            pb: smPb,
            en: smEn || 'O Satguru Kabir Saheb, bless us with eternal shelter in Satyanaam.',
          },
        }
      : {}),
    sggsReference: `Sri Guru Granth Sahib Ji • Ang ${ang}`,
  };
}

function buildNitnemItem(
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const titleObj = buildTitleValue(fields, `नितनेम पाठ ${fallbackOrder}`);
  const orderNum = parseOrderNumber(fields, fallbackOrder);
  const chapterHint = stripSmartPasteTags(fields.CHAPTER || fields.SECTION_ID || fields.SECTION || '').trim();
  const chapterAscii = toAsciiDigits(chapterHint);
  const hasNumericChapter = /^\d+$/.test(chapterAscii);
  const explicitChapterNum = hasNumericChapter ? Math.floor(Number(chapterAscii)) : undefined;

  const nitnemScope =
    explicitChapterNum === 0
      ? 'prabhat'
      : inferNitnemScopeForEntry({
          sectionId: chapterHint,
          title: titleObj.hi,
          order: explicitChapterNum === 0 ? 0 : orderNum,
        });
  const compositeKey = getNitnemCompositeKey(nitnemScope, titleObj.hi);
  const stableId =
    explicitChapterNum !== undefined
      ? `1_vani_${explicitChapterNum}_${orderNum}`
      : `slot-1-nitnem-smart-${nitnemScope}-${orderNum}`;

  const parsedVersePairs = fields.VERSE_PAIRS ? parseVersePairsBlock(fields.VERSE_PAIRS, stableId) : [];

  const bodyHi = splitVerbatimLines(fields.BODY_HI || fields.BODY || fields.DEVANAGARI || fields.MOOL_VANI || fields.LINES || fields.RAW_BODY || '');
  const bodyPa = splitVerbatimLines(fields.BODY_PA || fields.BODY_PB || '');
  const bodyEn = splitVerbatimLines(fields.BODY_EN || fields.ENGLISH || '');

  const bhHi = normCommentaryHi(fields.BHAVARTH_HI || fields.BHAVARTH || fields.SARAL_BHAVARTH_HI || '');
  const bhPb = normCommentaryPb(fields.BHAVARTH_PA || fields.BHAVARTH_PB || fields.SARAL_BHAVARTH_PA || '');
  const bhEn = normCommentaryEn(fields.BHAVARTH_EN || fields.SARAL_BHAVARTH_EN || fields.ENGLISH_TRANSLATION || '');

  if (
    parsedVersePairs.length === 0 &&
    bodyHi.length === 0 &&
    bodyPa.length === 0 &&
    bodyEn.length === 0 &&
    !bhHi &&
    !fields.TITLE_HI &&
    !fields.TITLE
  ) {
    return null;
  }

  const jmHi = normCommentaryHi(fields.JEEVAN_SANDESH_HI || fields.JEEVAN_SANDESH || fields.CHINTAN_HI || '');
  const jmPb = normCommentaryPb(fields.JEEVAN_SANDESH_PA || fields.JEEVAN_SANDESH_PB || fields.CHINTAN_PA || '');
  const jmEn = normCommentaryEn(fields.JEEVAN_SANDESH_EN || fields.CHINTAN_EN || '');
  const shab = parseShabdarthStructured(fields);

  const finalHi =
    parsedVersePairs.length > 0
      ? parsedVersePairs.flatMap((v) => v.lines.hi)
      : bodyHi.length > 0
      ? bodyHi
      : bodyPa.length > 0
      ? bodyPa
      : bodyEn;
  const finalPa =
    parsedVersePairs.length > 0
      ? parsedVersePairs.flatMap((v) => v.lines.pb)
      : bodyPa.length > 0
      ? bodyPa
      : finalHi.map((l) => devanagariToGurmukhi(l));
  const finalEn =
    parsedVersePairs.length > 0
      ? parsedVersePairs.flatMap((v) => v.lines.en)
      : bodyEn.length > 0
      ? bodyEn
      : finalHi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));

  const firstPairBh = parsedVersePairs[0]?.bhavarth;
  const topBhHi = bhHi || firstPairBh?.hi || '';
  const topBhPb = bhPb || firstPairBh?.pb || '';
  const topBhEn = bhEn || firstPairBh?.en || '';

  return {
    id: stableId,
    ...(explicitChapterNum !== undefined ? { chapterNumber: explicitChapterNum, shabadNumber: orderNum } : {}),
    order: orderNum,
    orderNumber: orderNum,
    sectionId: nitnemScope,
    compositeKey,
    title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
    lines: { hi: finalHi, pb: finalPa, en: finalEn },
    ...(parsedVersePairs.length > 0
      ? {
          verses: parsedVersePairs.map((v, vIdx) => ({
            ...v,
            ...(vIdx === parsedVersePairs.length - 1 && (jmHi || jmPb || jmEn)
              ? { spiritualEssence: { hi: jmHi || jmEn || jmPb, pb: jmPb, en: jmEn } }
              : {}),
          })),
        }
      : {}),
    ...(topBhHi || topBhPb || topBhEn
      ? {
          bhavarth: {
            hi: topBhHi || topBhEn || topBhPb,
            pb: topBhPb,
            en: topBhEn,
          },
          ...(topBhEn ? { englishTranslation: topBhEn } : {}),
        }
      : {}),
    ...(jmHi || jmPb || jmEn
      ? {
          lifeMessage: { hi: jmHi, pb: jmPb, en: jmEn },
          contemplation: { hi: jmHi, pb: jmPb, en: jmEn },
        }
      : {}),
    ...(shab.byLang ? { shabdarth: shab.byLang } : {}),
  };
}

function buildKabirSagarDialogueItem(
  parsed: ParsedBlockData,
  fallbackOrder: number
): Record<string, unknown> | null {
  const { fields, orderedTurns } = parsed;
  const sectionId = stripSmartPasteTags(fields.SECTION_ID || fields.SECTION || fields.CHAPTER || 'ks-bodh-1').trim();
  const prasangHi = normCommentaryHi(fields.PRASANG_HI || fields.PRASANG || fields.CONTEXT || '');
  const dohaLines = splitVerbatimLines(fields.DOHA || fields.MOOL_VANI || fields.DEVANAGARI || fields.LINES || fields.RAW_BODY || '');
  const bhHi = normCommentaryHi(fields.SARAL_BHAVARTH_HI || fields.SARAL_BHAVARTH || fields.BHAVARTH_HI || fields.BHAVARTH || '');
  const bhPb = normCommentaryPb(fields.SARAL_BHAVARTH_PA || fields.SARAL_BHAVARTH_PB || fields.BHAVARTH_PA || fields.BHAVARTH_PB || '');
  const bhEn = normCommentaryEn(fields.SARAL_BHAVARTH_EN || fields.BHAVARTH_EN || '');
  const deepHi = normCommentaryHi(fields.DEEP_INSIGHT || '');
  const discHi = normCommentaryHi(fields.DAILY_DISCIPLINE || '');

  const dialogues = orderedTurns.map((turn) => {
    const isSatguru = turn.key === 'SATGURU_VANI';
    const textHi = normCommentaryHi(turn.value);
    return {
      role: isSatguru ? 'satguru' : 'seeker',
      speaker: isSatguru
        ? {
            hi: 'सतगुरु कबीर साहेब (सतगुरु वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਸਤਗੁਰੂ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb',
          }
        : {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb',
          },
      text: {
        hi: textHi,
        pb: devanagariToGurmukhi(textHi),
        en: textHi,
      },
    };
  });

  if (!prasangHi && dialogues.length === 0 && dohaLines.length === 0 && !bhHi) {
    return null;
  }

  const secNumMatch = toAsciiDigits(sectionId).match(/(\d+)/);
  const sectionIdx = secNumMatch ? Number(secNumMatch[1]) : fallbackOrder;
  const titleObj = buildTitleValue(fields, `कबीर सागर संवाद #${sectionIdx}`);

  return {
    id: `slot-5-ks-${sectionId}-${fallbackOrder}`,
    sectionId,
    order: fallbackOrder,
    orderNumber: fallbackOrder,
    sectionIndex: sectionIdx,
    category: 'Prasang',
    type: 'katha',
    title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
    ...(prasangHi
      ? {
          prasangPrishthabhumi: {
            hi: prasangHi,
            pb: devanagariToGurmukhi(prasangHi),
            en: prasangHi,
          },
        }
      : {}),
    ...(dialogues.length > 0 ? { dialogues } : {}),
    ...(dohaLines.length > 0
      ? {
          mulvani: {
            hi: dohaLines,
            pb: dohaLines.map((l) => devanagariToGurmukhi(l)),
            en: dohaLines.map((l) => devanagariToRoman(l)),
          },
          lines: {
            hi: dohaLines,
            pb: dohaLines.map((l) => devanagariToGurmukhi(l)),
            en: dohaLines.map((l) => devanagariToRoman(l)),
          },
        }
      : {}),
    ...(bhHi || bhPb || bhEn
      ? {
          saralBhavarth: { hi: bhHi, pb: bhPb, en: bhEn },
          bhavarth: { hi: bhHi, pb: bhPb, en: bhEn },
        }
      : {}),
    ...(deepHi
      ? {
          deepInsight: { hi: deepHi, pb: '', en: '' },
        }
      : {}),
    ...(discHi
      ? {
          dailyDiscipline: {
            title: { hi: 'दैनिक साधना नियम', pb: 'ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ ਨਿਯਮ', en: 'Daily Discipline' },
            actionStep: { hi: discHi, pb: '', en: '' },
          },
        }
      : {}),
  };
}

function buildGranth5StepItem(
  slotId: AdminGranthSlotId,
  slotNumber: number,
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const chapterNum = parseChapterNumber(fields, 1);
  const orderNum = parseOrderNumber(fields, fallbackOrder);
  const titleObj = buildTitleValue(fields, `प्रविष्टि ${orderNum}`);
  const moolLines = splitVerbatimLines(fields.MOOL_VANI || fields.DEVANAGARI || fields.BODY_HI || fields.LINES || fields.RAW_BODY || '');

  const shab = parseShabdarthStructured(fields);
  const bhHi = normCommentaryHi(fields.BHAVARTH_HI || fields.BHAVARTH || fields.INWARD || '');
  const bhPb = normCommentaryPb(fields.BHAVARTH_PA || fields.BHAVARTH_PB || '');
  const bhEn = normCommentaryEn(fields.BHAVARTH_EN || fields.ENGLISH || fields.ENGLISH_TRANSLATION || '');

  const chHi = normCommentaryHi(fields.CHINTAN_HI || fields.CHINTAN || fields.CONTEMPLATION || '');
  const chPb = normCommentaryPb(fields.CHINTAN_PA || fields.CHINTAN_PB || '');
  const chEn = normCommentaryEn(fields.CHINTAN_EN || '');

  const acHi = normCommentaryHi(fields.ACHARAN_HI || fields.ACHARAN || fields.ACHARANA_HI || fields.ACHARANA || fields.SADHANA || fields.PRACTICAL || '');
  const acPb = normCommentaryPb(fields.ACHARAN_PA || fields.ACHARAN_PB || fields.ACHARANA_PA || fields.ACHARANA_PB || '');
  const acEn = normCommentaryEn(fields.ACHARAN_EN || fields.ACHARANA_EN || '');

  const smHi = normCommentaryHi(fields.SAMARPAN_HI || fields.SAMARPAN || fields.PRAYER || '');
  const smPb = normCommentaryPb(fields.SAMARPAN_PA || fields.SAMARPAN_PB || '');
  const smEn = normCommentaryEn(fields.SAMARPAN_EN || '');

  if (moolLines.length === 0 && !bhHi && !fields.TITLE_HI && !fields.TITLE) return null;

  const sectionHint = stripSmartPasteTags(fields.SECTION_ID || fields.SECTION || fields.ANG || fields.CHAPTER || '').trim();
  return {
    id: `${slotId}-ch${chapterNum}-ord${orderNum}`,
    slotNumber,
    chapterNumber: chapterNum,
    order: orderNum,
    orderNumber: orderNum,
    ...(sectionHint ? { sectionId: sectionHint } : {}),
    title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
    lines: {
      hi: moolLines,
      pb: moolLines.map((l) => devanagariToGurmukhi(l)),
      en: moolLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l)),
    },
    ...(shab.byLang ? { shabdarth: shab.byLang } : {}),
    ...(bhHi || bhPb || bhEn
      ? { bhavarth: { hi: bhHi || bhEn || bhPb, pb: bhPb, en: bhEn } }
      : {}),
    ...(chHi || chPb || chEn
      ? {
          contemplation: { hi: chHi, pb: chPb, en: chEn },
          chintan: { hi: chHi, pb: chPb, en: chEn },
        }
      : {}),
    ...(acHi || acPb || acEn
      ? {
          practicalApplication: { hi: acHi, pb: acPb, en: acEn },
          acharana: { hi: acHi, pb: acPb, en: acEn },
        }
      : {}),
    ...(smHi || smPb || smEn
      ? {
          samarpanPrayer: { hi: smHi, pb: smPb, en: smEn },
          samarpan: { hi: smHi, pb: smPb, en: smEn },
        }
      : {}),
  };
}

function buildSakhi11StepItem(
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const sakhiNumber = parseOrderNumber(fields, fallbackOrder);
  const granth = normCommentaryHi(fields.GRANTH || 'सतगुरु कबीर साखी संग्रह');
  const angName = normCommentaryHi(fields.ANG_NAME || 'गुरुदेव को अंग');
  const moolLines = splitVerbatimLines(fields.STEP_1_MOOL_VANI || fields.MOOL_VANI || fields.RAW_BODY || '');
  const arthHi = normCommentaryHi(fields.STEP_1_ARTH_HI || fields.BHAVARTH_HI || '');
  const arthPb = normCommentaryPb(fields.STEP_1_ARTH_PA || fields.STEP_1_ARTH_PB || '');
  const arthEn = normCommentaryEn(fields.STEP_1_ARTH_EN || '');

  if (moolLines.length === 0 && !arthHi && !fields.STEP_4_BHAVARTH_HI) return null;

  const shab = parseShabdarthStructured(fields);
  const sandarbhHi = normCommentaryHi(fields.STEP_2_SANDARBH_HI || '');
  const sandarbhPb = normCommentaryPb(fields.STEP_2_SANDARBH_PA || fields.STEP_2_SANDARBH_PB || '');
  const sandarbhEn = normCommentaryEn(fields.STEP_2_SANDARBH_EN || '');

  const quizRaw = stripSmartPasteTags(fields.STEP_5_QUIZ || '').trim();
  const bhavarth4Hi = normCommentaryHi(fields.STEP_4_BHAVARTH_HI || '');
  const rahasyaHi = normCommentaryHi(fields.STEP_6_RAHASYA_HI || '');
  const chintan9Hi = normCommentaryHi(fields.STEP_9_CHINTAN_HI || '');
  const dhyan10Hi = normCommentaryHi(fields.STEP_10_DHYAN_HI || '');
  const sankalp11Hi = normCommentaryHi(fields.STEP_11_SANKALP_HI || '');

  return {
    id: `slot-33-sakhi-${sakhiNumber}`,
    entryType: 'sakhi_11step',
    sakhiNumber,
    order: sakhiNumber,
    orderNumber: sakhiNumber,
    granth,
    angName,
    category: angName,
    title: {
      hi: `स्वाध्याय साखी #${sakhiNumber} · ${angName}`,
      pb: `ਸਵਾਧਿਆਇ ਸਾਖੀ #${sakhiNumber} · ${devanagariToGurmukhi(angName)}`,
      en: `Swadhyay Sakhi #${sakhiNumber}`,
    },
    step1MoolVani: moolLines,
    lines: {
      hi: moolLines,
      pb: moolLines.map((l) => devanagariToGurmukhi(l)),
      en: moolLines.map((l) => devanagariToRoman(l)),
    },
    step1Arth: { hi: arthHi, pb: arthPb, en: arthEn },
    step1PathVidhiHi: normCommentaryHi(fields.STEP_1_PATH_VIDHI_HI || ''),
    step2Sandarbh: { hi: sandarbhHi, pb: sandarbhPb, en: sandarbhEn },
    context: { hi: sandarbhHi, pb: sandarbhPb, en: sandarbhEn },
    ...(shab.byLang ? { step3Shabdarth: shab.byLang, shabdarth: shab.byLang } : {}),
    step4BhavarthHi: bhavarth4Hi,
    step4PrernaHi: normCommentaryHi(fields.STEP_4_PRERNA_HI || ''),
    step4ManthanHi: normCommentaryHi(fields.STEP_4_MANTHAN_HI || ''),
    step5QuizRaw: quizRaw,
    step6RahasyaHi: rahasyaHi,
    step6NishkarshHi: normCommentaryHi(fields.STEP_6_NISHKARSH_HI || ''),
    step7ShikshaHi: normCommentaryHi(fields.STEP_7_SHIKSHA_HI || ''),
    step8Samanantar: normCommentaryHi(fields.STEP_8_SAMANANTAR || ''),
    step9ChintanHi: chintan9Hi,
    step10DhyanHi: dhyan10Hi,
    step11AashirvadHi: normCommentaryHi(fields.STEP_11_AASHIRVAD_HI || ''),
    step11SankalpHi: sankalp11Hi,
    bhavarth: {
      hi: bhavarth4Hi || arthHi,
      pb: arthPb,
      en: arthEn,
    },
    chintan: { hi: chintan9Hi, pb: '', en: '' },
    acharana: { hi: sankalp11Hi, pb: '', en: '' },
  };
}

function buildRehatnamaItem(
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const ruleNumber = parseOrderNumber(fields, fallbackOrder);
  const hi = normCommentaryHi(fields.TEXT_HI || fields.BODY_HI || fields.MOOL_VANI || fields.RAW_BODY || '');
  const pb = normCommentaryPb(fields.TEXT_PA || fields.TEXT_PB || fields.BODY_PA || '');
  const en = normCommentaryEn(fields.TEXT_EN || fields.BODY_EN || '');
  if (!hi && !pb && !en) return null;

  const finalHi = hi || en || pb;
  const finalPb = pb || devanagariToGurmukhi(finalHi);
  const finalEn = en || finalHi;

  return {
    id: `58_rehatnama_0_${ruleNumber}`,
    ruleNumber,
    orderNumber: ruleNumber,
    order: ruleNumber,
    category: stripSmartPasteTags(fields.CATEGORY || 'sumiran-bhakti').trim() || 'sumiran-bhakti',
    title: {
      hi: `रहतनामा नियम ${ruleNumber}`,
      pb: `ਰਹਿਤਨਾਮਾ ਨਿਯਮ ${ruleNumber}`,
      en: `Rehatnama Rule ${ruleNumber}`,
    },
    ruleText: { hi: finalHi, pb: finalPb, en: finalEn },
    lines: { hi: [finalHi], pb: [finalPb], en: [finalEn] },
    commentary: {
      hi: normCommentaryHi(fields.BHAVARTH_HI || ''),
      pb: normCommentaryPb(fields.BHAVARTH_PA || fields.BHAVARTH_PB || ''),
      en: normCommentaryEn(fields.BHAVARTH_EN || ''),
    },
  };
}

function buildAcharyaParamparaItem(
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const vanshNumber = parseOrderNumber(fields, fallbackOrder);
  const nameObj = buildTitleValue(fields, `वंशाचार्य #${vanshNumber}`);
  const prakatya = normCommentaryHi(fields.PRAKATYA || '');
  const chadarTilak = normCommentaryHi(fields.CHADAR_TILAK || '');
  const gaddiHi = normCommentaryHi(fields.GADDI_HI || fields.GADDI || '');
  const gaddiPb = normCommentaryPb(fields.GADDI_PA || fields.GADDI_PB || '');
  const gaddiEn = normCommentaryEn(fields.GADDI_EN || '');
  const satlokGaman = normCommentaryHi(fields.SATLOK_GAMAN || '');
  const noteHi = normCommentaryHi(fields.NOTE_HI || fields.NOTE || fields.BHAVARTH_HI || '');
  const notePb = normCommentaryPb(fields.NOTE_PA || fields.NOTE_PB || fields.BHAVARTH_PA || '');
  const noteEn = normCommentaryEn(fields.NOTE_EN || fields.BHAVARTH_EN || '');

  if (!fields.NAME_HI && !fields.NAME && !fields.TITLE_HI && !noteHi && !gaddiHi) return null;

  const summaryHiParts = [prakatya ? `प्राकट्य: ${prakatya}` : '', chadarTilak ? `चादर तिलक: ${chadarTilak}` : '', satlokGaman ? `सतलोक गमन: ${satlokGaman}` : ''].filter(Boolean);
  const roleLineHi = summaryHiParts.join(' · ') || 'कबीर पंथ पावन वंशाचार्य';

  return {
    id: `40_acharya_parampara_0_${vanshNumber}`,
    vanshNumber,
    orderNumber: vanshNumber,
    order: vanshNumber,
    name: { hi: nameObj.hi, pb: nameObj.pb, en: nameObj.en },
    title: { hi: nameObj.hi, pb: nameObj.pb, en: nameObj.en },
    prakatya,
    chadarTilak,
    satlokGaman,
    gaddi: {
      hi: gaddiHi,
      pb: gaddiPb || (gaddiHi ? devanagariToGurmukhi(gaddiHi) : ''),
      en: gaddiEn || gaddiHi,
    },
    seat: {
      hi: gaddiHi,
      pb: gaddiPb || (gaddiHi ? devanagariToGurmukhi(gaddiHi) : ''),
      en: gaddiEn || gaddiHi,
    },
    lines: {
      hi: [roleLineHi, gaddiHi].filter(Boolean),
      pb: [devanagariToGurmukhi(roleLineHi), gaddiPb || devanagariToGurmukhi(gaddiHi)].filter(Boolean),
      en: [roleLineHi, gaddiEn || gaddiHi].filter(Boolean),
    },
    note: { hi: noteHi, pb: notePb, en: noteEn },
    bhavarth: { hi: noteHi, pb: notePb, en: noteEn },
    context: { hi: roleLineHi, pb: devanagariToGurmukhi(roleLineHi), en: roleLineHi },
  };
}

function buildGeneralVaniItem(
  slotId: AdminGranthSlotId,
  slotNumber: number,
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const chapterNum = parseChapterNumber(fields, 1);
  const orderNum = parseOrderNumber(fields, fallbackOrder);
  const titleObj = buildTitleValue(fields, `प्रविष्टि ${orderNum}`);
  const bodyHi = splitVerbatimLines(fields.BODY_HI || fields.BODY || fields.DEVANAGARI || fields.MOOL_VANI || fields.LINES || fields.RAW_BODY || '');
  const bodyPa = splitVerbatimLines(fields.BODY_PA || fields.BODY_PB || '');
  const bodyEn = splitVerbatimLines(fields.BODY_EN || '');

  const bhHi = normCommentaryHi(fields.BHAVARTH_HI || fields.BHAVARTH || fields.SARAL_BHAVARTH_HI || '');
  const bhPb = normCommentaryPb(fields.BHAVARTH_PA || fields.BHAVARTH_PB || '');
  const bhEn = normCommentaryEn(fields.BHAVARTH_EN || fields.ENGLISH || fields.ENGLISH_TRANSLATION || '');

  if (bodyHi.length === 0 && bodyPa.length === 0 && bodyEn.length === 0 && !bhHi && !fields.TITLE_HI && !fields.TITLE) {
    return null;
  }

  const finalHi = bodyHi.length > 0 ? bodyHi : bodyPa.length > 0 ? bodyPa : bodyEn;
  const finalPa = bodyPa.length > 0 ? bodyPa : finalHi.map((l) => devanagariToGurmukhi(l));
  const finalEn = bodyEn.length > 0 ? bodyEn : finalHi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));

  return {
    id: `${slotId}-ch${chapterNum}-ord${orderNum}`,
    slotNumber,
    chapterNumber: chapterNum,
    order: orderNum,
    orderNumber: orderNum,
    title: titleObj.hasMultilingual ? { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en } : titleObj.hi,
    lines: bodyPa.length > 0 || bodyEn.length > 0 ? { hi: finalHi, pb: finalPa, en: finalEn } : finalHi,
    ...(bhHi || bhPb || bhEn
      ? {
          bhavarth: bhPb || bhEn ? { hi: bhHi, pb: bhPb, en: bhEn } : bhHi,
        }
      : {}),
    ...(bhEn ? { englishTranslation: bhEn } : {}),
  };
}

function buildQuizItem(
  slotId: AdminGranthSlotId,
  slotNumber: number,
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const qHi = normCommentaryHi(fields.QUESTION_HI || fields.QUESTION || '');
  const qPb = normCommentaryPb(fields.QUESTION_PA || fields.QUESTION_PB || '');
  const qEn = normCommentaryEn(fields.QUESTION_EN || '');
  if (!qHi && !qPb && !qEn) return null;

  const parseOpts = (raw: string, purifier: (s: string) => string): string[] =>
    stripSmartPasteTags(raw || '')
      .split(/\s*\|\s*|\r?\n/)
      .map((o) => purifier(o.trim()))
      .filter(Boolean);

  const optsHi = parseOpts(fields.OPTIONS_HI || fields.OPTIONS || '', normCommentaryHi);
  const optsPb = parseOpts(fields.OPTIONS_PA || fields.OPTIONS_PB || '', normCommentaryPb);
  const optsEn = parseOpts(fields.OPTIONS_EN || '', normCommentaryEn);

  const answerIdxRaw = Number(toAsciiDigits(fields.ANSWER_INDEX || fields.ANSWER || '0'));
  const correctIndex = Number.isFinite(answerIdxRaw) && answerIdxRaw >= 0 ? Math.floor(answerIdxRaw) : 0;

  const expHi = normCommentaryHi(fields.EXPLANATION_HI || fields.EXPLANATION || '');
  const expPb = normCommentaryPb(fields.EXPLANATION_PA || fields.EXPLANATION_PB || '');
  const expEn = normCommentaryEn(fields.EXPLANATION_EN || '');
  const sourceSlot = stripSmartPasteTags(fields.SOURCE_SLOT || '').trim();
  const sourceKey = stripSmartPasteTags(fields.SOURCE_KEY || '').trim();
  const orderNum = parseOrderNumber(fields, fallbackOrder);
  const keySlug = sourceKey
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const deterministicId = keySlug
    ? `${slotId}-quiz-${keySlug}`
    : `${slotId}-quiz-ord-${orderNum}`;

  return {
    id: deterministicId,
    entryType: 'quiz',
    slotNumber,
    order: orderNum,
    orderNumber: orderNum,
    ...(sourceSlot ? { sourceSlot: Number(toAsciiDigits(sourceSlot)) || sourceSlot } : {}),
    ...(sourceKey ? { sourceKey } : {}),
    question: {
      hi: qHi || qEn || qPb,
      pb: qPb || (qHi ? devanagariToGurmukhi(qHi) : ''),
      en: qEn || qHi,
    },
    title: {
      hi: qHi || qEn || qPb,
      pb: qPb || (qHi ? devanagariToGurmukhi(qHi) : ''),
      en: qEn || qHi,
    },
    options: {
      hi: optsHi,
      pb: optsPb.length > 0 ? optsPb : optsHi.map((o) => devanagariToGurmukhi(o)),
      en: optsEn.length > 0 ? optsEn : optsHi,
    },
    correctIndex,
    answerIndex: correctIndex,
    explanation: {
      hi: expHi,
      pb: expPb,
      en: expEn,
    },
    bhavarth: {
      hi: expHi,
      pb: expPb,
      en: expEn,
    },
  };
}

function buildMediaItem(
  slotId: AdminGranthSlotId,
  slotNumber: number,
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const orderNum = parseOrderNumber(fields, fallbackOrder);
  const rawMediaType = stripSmartPasteTags(fields.MEDIA_TYPE || '').trim().toLowerCase();
  const defaultType = slotNumber === 31 ? 'audio' : slotNumber === 32 ? 'video' : 'image';
  const mediaType =
    rawMediaType === 'image' || rawMediaType === 'audio' || rawMediaType === 'video'
      ? rawMediaType
      : defaultType;

  const rawMediaUrl = stripSmartPasteTags(
    fields.MEDIA_URL || fields.IMAGE_URL || fields.VIDEO_URL || fields.AUDIO_URL || fields.URL || ''
  ).trim();

  if (slotNumber === 32 && (!isValidVideoMediaUrl(rawMediaUrl) || mediaType !== 'video')) {
    return null;
  }

  const finalMediaUrl =
    mediaType === 'image' && rawMediaUrl
      ? mapCloudinaryToLocalAsset(rawMediaUrl)
      : rawMediaUrl;

  const titleObj = buildTitleValue(fields, `मीडिया #${orderNum}`);
  const capHi = normCommentaryHi(fields.CAPTION_HI || fields.CAPTION || fields.SUBTITLE_HI || fields.DESCRIPTION_HI || '');
  const capPb = normCommentaryPb(fields.CAPTION_PA || fields.CAPTION_PB || fields.SUBTITLE_PA || fields.DESCRIPTION_PA || '');
  const capEn = normCommentaryEn(fields.CAPTION_EN || fields.SUBTITLE_EN || fields.DESCRIPTION_EN || '');

  if (!finalMediaUrl && !fields.TITLE_HI && !fields.TITLE && !capHi) return null;

  const tagsArr = stripSmartPasteTags(fields.TAGS || '')
    .split(/[,;\n]+/)
    .map((t) => t.replace(/^#/, '').trim().toLowerCase())
    .filter(Boolean);

  const effectiveTags =
    slotNumber === 21
      ? tagsArr.length > 0
        ? tagsArr
        : ['darshan']
      : tagsArr;

  const mediaPrefix =
    slotNumber === 32 ? '32_media_0_' : slotNumber === 31 ? '31_media_0_' : '21_media_0_';

  const subtitleObj =
    capHi || capPb || capEn
      ? {
          hi: capHi || capEn || capPb,
          pb: capPb || (capHi ? devanagariToGurmukhi(capHi) : ''),
          en: capEn || capHi,
        }
      : undefined;

  const speakerStr = normCommentaryHi(fields.SPEAKER || '');
  const durationStr = stripSmartPasteTags(fields.DURATION || '').trim();
  const categoryStr = stripSmartPasteTags(fields.CATEGORY || '').trim();

  return {
    id: `${mediaPrefix}${orderNum}`,
    order: orderNum,
    orderNumber: orderNum,
    mediaType,
    ...(mediaType === 'image'
      ? { imageUrl: finalMediaUrl, mediaUrl: finalMediaUrl }
      : { mediaUrl: finalMediaUrl }),
    ...(effectiveTags.length > 0 ? { tags: effectiveTags } : {}),
    ...(speakerStr ? { speaker: speakerStr } : {}),
    ...(durationStr ? { duration: durationStr } : {}),
    ...(categoryStr ? { category: categoryStr } : {}),
    title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
    ...(subtitleObj ? { subtitle: subtitleObj, caption: subtitleObj, bhavarth: subtitleObj } : {}),
    ...(capEn ? { englishTranslation: capEn } : {}),
  };
}

function buildSanskarBaalItem(
  fields: Record<string, string>,
  fallbackOrder: number
): Record<string, unknown> | null {
  const orderNum = parseOrderNumber(fields, fallbackOrder);
  const rawSubType = stripSmartPasteTags(fields.SUB_TYPE || '').trim().toLowerCase();
  const hasBaalFields = Boolean(fields.KATHA_HI || fields.KATHA || fields.BAL_SANKALP_HI || fields.BAL_SANKALP);
  const subType: 'sanskar' | 'baal_vatika' =
    rawSubType === 'baal_vatika' || rawSubType === 'baal' || (!rawSubType && hasBaalFields)
      ? 'baal_vatika'
      : 'sanskar';

  const titleObj = buildTitleValue(
    fields,
    subType === 'baal_vatika' ? `बाल कथा ${orderNum}` : `गृहस्थ संस्कार ${orderNum}`
  );
  const dohaHi = splitVerbatimLines(
    fields.DOHA || fields.MOOL_VANI || fields.BODY_HI || fields.BODY || fields.LINES || ''
  );
  const dohaPb = dohaHi.map((l) => devanagariToGurmukhi(l));
  const dohaEn = dohaHi.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));

  if (subType === 'baal_vatika') {
    const kathaHi = normCommentaryHi(fields.KATHA_HI || fields.KATHA || fields.BHAVARTH_HI || '');
    const kathaPb = normCommentaryPb(fields.KATHA_PA || fields.KATHA_PB || fields.BHAVARTH_PA || '');
    const kathaEn = normCommentaryEn(fields.KATHA_EN || fields.BHAVARTH_EN || '');
    const sankalpHi = normCommentaryHi(fields.BAL_SANKALP_HI || fields.BAL_SANKALP || fields.ACHARAN_HI || '');
    const sankalpPb = normCommentaryPb(fields.BAL_SANKALP_PA || fields.BAL_SANKALP_PB || fields.ACHARAN_PA || '');
    const sankalpEn = normCommentaryEn(fields.BAL_SANKALP_EN || fields.ACHARAN_EN || '');
    if (!fields.TITLE_HI && !fields.TITLE && dohaHi.length === 0 && !kathaHi && !sankalpHi) return null;

    return {
      id: `baal-custom-${orderNum}`,
      slotNumber: 60,
      subType: 'baal_vatika',
      order: orderNum,
      orderNumber: orderNum,
      ageGroup: stripSmartPasteTags(fields.AGE_GROUP || '५–१२ वर्ष').trim() || '५–१२ वर्ष',
      title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
      sakhi: { hi: dohaHi, pb: dohaPb, en: dohaEn },
      lines: { hi: dohaHi, pb: dohaPb, en: dohaEn },
      katha: {
        hi: kathaHi,
        pb: kathaPb || (kathaHi ? devanagariToGurmukhi(kathaHi) : ''),
        en: kathaEn || kathaHi,
      },
      balSankalp: {
        hi: sankalpHi,
        pb: sankalpPb || (sankalpHi ? devanagariToGurmukhi(sankalpHi) : ''),
        en: sankalpEn || sankalpHi,
      },
      bhavarth: { hi: kathaHi, pb: kathaPb, en: kathaEn },
    };
  }

  const stepsHi = splitVerbatimLines(fields.RITUAL_STEPS_HI || fields.RITUAL_STEPS || fields.BODY_HI || '');
  const stepsPb = splitVerbatimLines(fields.RITUAL_STEPS_PA || fields.RITUAL_STEPS_PB || '');
  const stepsEn = splitVerbatimLines(fields.RITUAL_STEPS_EN || '');
  const bhHi = normCommentaryHi(fields.BHAVARTH_HI || fields.BHAVARTH || '');
  const bhPb = normCommentaryPb(fields.BHAVARTH_PA || fields.BHAVARTH_PB || '');
  const bhEn = normCommentaryEn(fields.BHAVARTH_EN || fields.ENGLISH || '');
  const acHi = normCommentaryHi(fields.ACHARAN_HI || fields.ACHARAN || '');
  const acPb = normCommentaryPb(fields.ACHARAN_PA || fields.ACHARAN_PB || '');
  const acEn = normCommentaryEn(fields.ACHARAN_EN || '');

  if (!fields.TITLE_HI && !fields.TITLE && dohaHi.length === 0 && stepsHi.length === 0 && !bhHi) {
    return null;
  }

  return {
    id: `sanskar-custom-${orderNum}`,
    slotNumber: 60,
    subType: 'sanskar',
    order: orderNum,
    orderNumber: orderNum,
    title: { hi: titleObj.hi, pb: titleObj.pb, en: titleObj.en },
    ritualSteps: {
      hi: stepsHi,
      pb: stepsPb.length > 0 ? stepsPb : stepsHi.map((s) => devanagariToGurmukhi(s)),
      en: stepsEn.length > 0 ? stepsEn : stepsHi,
    },
    doha: { hi: dohaHi, pb: dohaPb, en: dohaEn },
    lines: { hi: dohaHi, pb: dohaPb, en: dohaEn },
    meaning: {
      hi: bhHi,
      pb: bhPb || (bhHi ? devanagariToGurmukhi(bhHi) : ''),
      en: bhEn || bhHi,
    },
    bhavarth: { hi: bhHi, pb: bhPb, en: bhEn },
    practicalGuidance: {
      hi: acHi,
      pb: acPb || (acHi ? devanagariToGurmukhi(acHi) : ''),
      en: acEn || acHi,
    },
    acharana: { hi: acHi, pb: acPb, en: acEn },
  };
}

// ---------------------------------------------------------------------------
// Main Multi-Slot Archetype Smart Paste Executor
// ---------------------------------------------------------------------------

export async function executeSmartMultiSlotPaste(
  rawText: string,
  defaultSlotId: AdminGranthSlotId,
  options?: {
    forceTargetSlot?: boolean;
    slot33SubMode?: Slot33SubMode;
    overwriteExistingChapter?: boolean;
    autoIncrementChapters?: boolean;
  }
): Promise<SmartPasteExecutionResult> {
  const cleaned = (rawText || '').trim();
  if (!cleaned) {
    return {
      ok: false,
      savedCount: 0,
      slotsTouched: [],
      summaryHi: '',
      errorHi: 'स्मार्ट पेस्ट बॉक्स रिक्त है। कृपया सामग्री पेस्ट करें।',
    };
  }

  const rawBlocks = splitSmartPasteRawBlocks(cleaned);

  if (rawBlocks.length === 0) {
    return {
      ok: false,
      savedCount: 0,
      slotsTouched: [],
      summaryHi: '',
      errorHi: 'कोई वैध खंड या वाणी नहीं मिली।',
    };
  }

  const groupedBySlot = new Map<
    AdminGranthSlotId,
    Array<{ parsed: ParsedBlockData; sggsChapterNum?: number }>
  >();

  rawBlocks.forEach((blk) => {
    const parsed = parseBlockTags(blk);
    const slotHint = parsed.fields.SLOT || parsed.fields.TARGET_SLOT || '';
    const resolved = options?.forceTargetSlot
      ? normalizeFallbackSlot(defaultSlotId)
      : resolveSmartSlotId(slotHint, defaultSlotId);
    if (!groupedBySlot.has(resolved.slotId)) groupedBySlot.set(resolved.slotId, []);
    groupedBySlot.get(resolved.slotId)!.push({ parsed, sggsChapterNum: resolved.sggsChapterNum });
  });

  let totalSaved = 0;
  const touched: AdminGranthSlotId[] = [];
  const autoIncrementNotes: string[] = [];
  const shouldOverwrite = Boolean(options?.overwriteExistingChapter);
  const shouldAutoIncrement = Boolean(options?.autoIncrementChapters) && !shouldOverwrite;
  let blockedNoPasteNote = '';

  for (const [slotId, blockEntries] of groupedBySlot.entries()) {
    const slotMeta = ADMIN_GRANTH_SLOTS.find((s) => s.id === slotId);
    const slotNumber = slotMeta?.slotNumber || 1;
    const tType = getTemplateTypeForSlot(slotNumber, options?.slot33SubMode || 'sakhi_11step');

    if (tType === 'no_paste') {
      blockedNoPasteNote = getNoPasteSourceNote(slotNumber).descriptionHi;
      continue;
    }

    const existingRaw = getSlotRawJson(slotId);

    // 1. Slot #6 Ulatbaasi (part of granth_5step archetype, compiled to UlatbansiSlot6Item)
    if (slotId === 'slot-6-ulatbaasi') {
      const existingList = parseSlot6RawToItems(existingRaw);
      const nextList: UlatbansiSlot6Item[] = [...existingList];

      blockEntries.forEach(({ parsed }, idx) => {
        const { fields } = parsed;
        let orderNum =
          Number(toAsciiDigits(fields.ORDER || fields.NUM || fields.INDEX || '')) ||
          nextList.reduce((m, it) => Math.max(m, it.number), 250) + idx + 1;
        if (shouldAutoIncrement && nextList.some((it) => it.number === orderNum)) {
          const origNum = orderNum;
          const maxNum = nextList.reduce((m, it) => Math.max(m, it.number), 0);
          orderNum = maxNum + 1;
          autoIncrementNotes.push(`#${origNum}→#${orderNum}`);
        }
        const titleHi = purifyUlatbansiSacredSpelling(
          stripSmartPasteTags(fields.TITLE_HI || fields.TITLE || `उलटबांसी #${orderNum}`),
          'hi'
        );
        const verseHi = stripSmartPasteTags(
          fields.MOOL_VANI || fields.DEVANAGARI || fields.BODY_HI || fields.LINES || fields.RAW_BODY || ''
        ).trim();
        if (!verseHi) return;

        const outwardHi = purifyUlatbansiCommentary(
          stripSmartPasteTags(fields.OUTWARD || fields.SHABDARTH_HI || fields.SHABDARTH || ''),
          'hi'
        );
        const inwardHi = purifyUlatbansiCommentary(
          stripSmartPasteTags(fields.INWARD || fields.BHAVARTH_HI || fields.BHAVARTH || ''),
          'hi'
        );
        const sadhanaHi = purifyUlatbansiCommentary(
          stripSmartPasteTags(fields.SADHANA || fields.ACHARAN_HI || fields.ACHARAN || fields.CHINTAN_HI || fields.CHINTAN || ''),
          'hi'
        );

        const explicitOutwardPb = stripSmartPasteTags(fields.SHABDARTH_PA || fields.SHABDARTH_PB || '').trim();
        const explicitInwardPb = stripSmartPasteTags(fields.BHAVARTH_PA || fields.BHAVARTH_PB || '').trim();
        const explicitSadhanaPb = stripSmartPasteTags(fields.ACHARAN_PA || fields.ACHARAN_PB || fields.CHINTAN_PA || fields.CHINTAN_PB || '').trim();

        const entry: UlatbansiSlot6Item = {
          id: `ulatvasi-${orderNum}`,
          number: orderNum,
          realm: fields.REALM === 'antaryog' || fields.REALM === 'shunya-samadhi' ? fields.REALM : 'kautuhal',
          titleHi,
          titlePb: purifyUlatbansiSacredSpelling(
            stripSmartPasteTags(fields.TITLE_PA || fields.TITLE_PB || devanagariToGurmukhi(titleHi)),
            'pb'
          ),
          titleEn: purifyUlatbansiSacredSpelling(stripSmartPasteTags(fields.TITLE_EN || titleHi), 'en'),
          verseHi,
          versePb: devanagariToGurmukhi(verseHi),
          verseEn: devanagariToRoman(verseHi),
          outwardImageryHi: outwardHi,
          outwardImageryPb: explicitOutwardPb ? normCommentaryPb(explicitOutwardPb) : '',
          outwardImageryEn: normCommentaryEn(stripSmartPasteTags(fields.SHABDARTH_EN || outwardHi)),
          inwardEssenceHi: inwardHi,
          inwardEssencePb: explicitInwardPb ? normCommentaryPb(explicitInwardPb) : '',
          inwardEssenceEn: normCommentaryEn(
            stripSmartPasteTags(fields.BHAVARTH_EN || fields.ENGLISH || fields.ENGLISH_TRANSLATION || inwardHi)
          ),
          practicalSadhanaHi: sadhanaHi,
          practicalSadhanaPb: explicitSadhanaPb ? normCommentaryPb(explicitSadhanaPb) : '',
          practicalSadhanaEn: normCommentaryEn(stripSmartPasteTags(fields.ACHARAN_EN || fields.CHINTAN_EN || sadhanaHi)),
        };

        const matchIdx = nextList.findIndex((it) => it.number === orderNum || it.id === entry.id);
        if (matchIdx >= 0) nextList[matchIdx] = entry;
        else nextList.push(entry);
        totalSaved++;
      });

      if (nextList.length > 0) {
        const res = await injectSlotJson(slotId, compileSlot6ItemsToJson(nextList));
        if (res.ok) touched.push(slotId);
      }
      continue;
    }

    // 2. SGGS Shabad (Slot #8)
    if (tType === 'sggs_shabad') {
      let existingArr: Record<string, unknown>[] = [];
      try {
        if (existingRaw.trim()) {
          const p = JSON.parse(existingRaw);
          if (Array.isArray(p)) existingArr = p;
          else if (p && typeof p === 'object') {
            const po = p as Record<string, unknown>;
            if (Array.isArray(po.verses)) existingArr = po.verses as Record<string, unknown>[];
            else if (Array.isArray(po.chapters)) existingArr = po.chapters as Record<string, unknown>[];
            else existingArr = [po];
          }
        }
      } catch {}

      const merged = [...existingArr];
      const savedSummaries: string[] = [];
      blockEntries.forEach(({ parsed, sggsChapterNum }) => {
        const built = buildSggsItemFromFields(parsed.fields, 'slot-8-sggs', merged.length, sggsChapterNum, parsed.rawBlock);
        let chNum = Number(built.chapterNum || built.chapterNumber || 1);
        const shabNum = Number(built.order || built.shabadNumber || 1);
        if (
          shouldAutoIncrement &&
          merged.some((it) => Number(it.chapterNum || it.chapterNumber || 1) === chNum)
        ) {
          const origCh = chNum;
          const maxCh = merged.reduce(
            (m, it) => Math.max(m, Number(it.chapterNum || it.chapterNumber || 0)),
            0
          );
          chNum = maxCh + 1;
          built.chapterNum = chNum;
          built.chapterNumber = chNum;
          built.chapter = chNum;
          autoIncrementNotes.push(`Ch #${origCh}→#${chNum}`);
        }
        built.id = `slot-8-sggs-ch${chNum}-sh${shabNum}`;

        const existingIdx = merged.findIndex((it) => {
          const itCh = Number(it.chapterNum || it.chapterNumber || 1);
          const itOrd = Number(it.order || it.shabadNumber || it.ang || 1);
          if (itCh === chNum && itOrd === shabNum) return true;
          if (built.ang && Number(it.ang) === Number(built.ang)) return true;
          return false;
        });

        if (existingIdx >= 0 && !shouldAutoIncrement) {
          merged[existingIdx] = { ...merged[existingIdx], ...built };
        } else {
          merged.push(built);
        }
        savedSummaries.push(`Chapter ${chNum} | Shabad #${shabNum}`);
        totalSaved++;
      });

      merged.sort(strictNumericalCompare);

      const res = await injectSlotJson('slot-8-sggs', JSON.stringify(merged, null, 2));
      if (res.ok) {
        touched.push('slot-8-sggs');
        if (groupedBySlot.size === 1) {
          const sampleSeq = savedSummaries.slice(0, 3).join(', ');
          return {
            ok: true,
            savedCount: totalSaved,
            slotsTouched: touched,
            summaryHi: `✅ Saved Slot #8 | ${sampleSeq}${savedSummaries.length > 3 ? '...' : ''} (Total: ${totalSaved})`,
          };
        }
      }
      continue;
    }

    // 3. All remaining archetypes (`nitnem`, `kabir_sagar_dialogue`, `granth_5step`, `sakhi_11step`, `rehatnama`, `acharya_parampara`, `general_vani`, `quiz`, `media`)
    let existingItems: Record<string, unknown>[] = [];
    try {
      if (existingRaw.trim()) {
        const p = JSON.parse(existingRaw);
        if (Array.isArray(p)) existingItems = p;
        else if (p && typeof p === 'object') {
          const po = p as Record<string, unknown>;
          if (Array.isArray(po.chapters)) existingItems = po.chapters as Record<string, unknown>[];
          else if (Array.isArray(po.sections)) existingItems = po.sections as Record<string, unknown>[];
          else if (Array.isArray(po.items)) existingItems = po.items as Record<string, unknown>[];
          else existingItems = [po];
        }
      }
    } catch {}

    const cleanedExisting =
      slotId === 'slot-21-damakheda-index'
        ? existingItems.filter(
            (it) =>
              !(
                String(it.title || '').trim() === 'अध्याय १' &&
                JSON.stringify(it).includes('छूटे जम जंजाल')
              )
          )
        : slotId === 'slot-32-satsang-video'
        ? existingItems.filter(
            (it) =>
              !JSON.stringify(it).includes('पावन सत्संग वीडियो संग्रह — विशेष साधना सूत्र') &&
              isValidVideoMediaUrl(String(it.mediaUrl || it.videoUrl || it.url || ''))
          )
        : existingItems;

    const nextItems = [...cleanedExisting];

    blockEntries.forEach(({ parsed }, idx) => {
      const fallbackOrd = nextItems.length + idx + 1;
      let builtObj: Record<string, unknown> | null = null;

      if (tType === 'nitnem') {
        builtObj = buildNitnemItem(parsed.fields, fallbackOrd);
      } else if (tType === 'kabir_sagar_dialogue') {
        builtObj = buildKabirSagarDialogueItem(parsed, fallbackOrd);
      } else if (tType === 'granth_5step') {
        builtObj = buildGranth5StepItem(slotId, slotNumber, parsed.fields, fallbackOrd);
      } else if (tType === 'sakhi_11step') {
        builtObj = buildSakhi11StepItem(parsed.fields, fallbackOrd);
      } else if (tType === 'rehatnama') {
        builtObj = buildRehatnamaItem(parsed.fields, fallbackOrd);
      } else if (tType === 'acharya_parampara') {
        builtObj = buildAcharyaParamparaItem(parsed.fields, fallbackOrd);
      } else if (tType === 'quiz') {
        builtObj = buildQuizItem(slotId, slotNumber, parsed.fields, fallbackOrd);
      } else if (tType === 'media') {
        builtObj = buildMediaItem(slotId, slotNumber, parsed.fields, fallbackOrd);
      } else if (tType === 'sanskar_baal') {
        builtObj = buildSanskarBaalItem(parsed.fields, fallbackOrd);
      } else {
        builtObj = buildGeneralVaniItem(slotId, slotNumber, parsed.fields, fallbackOrd);
      }

      if (!builtObj) return;

      const existingIdx = nextItems.findIndex((it) => {
        if (builtObj!.id && it.id && String(it.id) === String(builtObj!.id)) return true;
        if (tType === 'nitnem') {
          if (builtObj!.compositeKey && it.compositeKey === builtObj!.compositeKey) return true;
          const bCh = Number(builtObj!.chapterNumber ?? builtObj!.chapter ?? 0);
          const iCh = Number(it.chapterNumber ?? it.chapter ?? 0);
          const bOrd = Number(builtObj!.order ?? builtObj!.orderNumber ?? 0);
          const iOrd = Number(it.order ?? it.orderNumber ?? 0);
          if (bCh === iCh && bOrd > 0 && bOrd === iOrd) return true;
        }
        if (tType === 'granth_5step' || tType === 'general_vani') {
          const bCh = Number(builtObj!.chapterNumber ?? builtObj!.chapter ?? 1);
          const iCh = Number(it.chapterNumber ?? it.chapter ?? 1);
          const bOrd = Number(builtObj!.order ?? builtObj!.orderNumber ?? 0);
          const iOrd = Number(it.order ?? it.orderNumber ?? 0);
          if (bCh === iCh && bOrd > 0 && bOrd === iOrd) return true;
          const bTitleHi = typeof builtObj!.title === 'object' ? (builtObj!.title as any)?.hi : String(builtObj!.title || '');
          const iTitleHi = typeof it.title === 'object' ? (it.title as any)?.hi : String(it.title || '');
          if (bTitleHi && iTitleHi && bTitleHi.trim() === iTitleHi.trim()) return true;
        }
        if (tType === 'kabir_sagar_dialogue') {
          const bSec = String(builtObj!.sectionId || '').trim();
          const iSec = String(it.sectionId || '').trim();
          const bOrd = Number(builtObj!.order ?? builtObj!.orderNumber ?? 0);
          const iOrd = Number(it.order ?? it.orderNumber ?? 0);
          if (bSec && bSec === iSec && bOrd > 0 && bOrd === iOrd) return true;
          const bPras = String(builtObj!.prasang || '').trim();
          const iPras = String(it.prasang || '').trim();
          if (bPras && bPras === iPras) return true;
        }
        if (tType === 'sanskar_baal') {
          const bSub = String(builtObj!.subType || '');
          const iSub = String(it.subType || '');
          const bOrd = Number(builtObj!.order ?? builtObj!.orderNumber ?? 0);
          const iOrd = Number(it.order ?? it.orderNumber ?? 0);
          if (bSub === iSub && bOrd > 0 && bOrd === iOrd) return true;
          const bTitle = typeof builtObj!.title === 'object' ? (builtObj!.title as any)?.hi : String(builtObj!.title || '');
          const iTitle = typeof it.title === 'object' ? (it.title as any)?.hi : String(it.title || '');
          if (bSub === iSub && bTitle && iTitle && bTitle.trim() === iTitle.trim()) return true;
        }
        if (tType === 'media' && builtObj!.order && Number(it.order) === Number(builtObj!.order)) return true;
        if (tType === 'rehatnama' && builtObj!.ruleNumber && Number(it.ruleNumber) === Number(builtObj!.ruleNumber)) return true;
        if (tType === 'acharya_parampara' && builtObj!.vanshNumber && Number(it.vanshNumber) === Number(builtObj!.vanshNumber)) return true;
        if (tType === 'sakhi_11step' && builtObj!.sakhiNumber && Number(it.sakhiNumber) === Number(builtObj!.sakhiNumber)) return true;
        if (tType === 'quiz') {
          if (builtObj!.sourceKey && it.sourceKey && String(it.sourceKey) === String(builtObj!.sourceKey)) return true;
          const itQ = (it.question as Record<string, unknown> | undefined)?.hi;
          const builtQ = (builtObj!.question as Record<string, unknown> | undefined)?.hi;
          if (typeof itQ === 'string' && typeof builtQ === 'string' && itQ.trim() && itQ.trim() === builtQ.trim()) {
            return true;
          }
        }
        return false;
      });

      if (existingIdx >= 0 && shouldAutoIncrement) {
        const origNum = extractItemChapterOrOrder(builtObj, tType, false);
        const maxNum = nextItems.reduce(
          (m, it) => Math.max(m, extractItemChapterOrOrder(it, tType, false)),
          0
        );
        const nextNum = Math.max(maxNum + 1, origNum + 1);
        if (builtObj.chapterNumber !== undefined) builtObj.chapterNumber = nextNum;
        if (builtObj.chapter !== undefined) builtObj.chapter = nextNum;
        if (builtObj.order !== undefined) builtObj.order = nextNum;
        if (builtObj.orderNumber !== undefined) builtObj.orderNumber = nextNum;
        if (builtObj.number !== undefined) builtObj.number = nextNum;
        if (tType === 'rehatnama') builtObj.ruleNumber = nextNum;
        if (tType === 'acharya_parampara') builtObj.vanshNumber = nextNum;
        if (tType === 'sakhi_11step') builtObj.sakhiNumber = nextNum;
        if (tType === 'nitnem') {
          const scopeStr = String(builtObj.majorCategoryId || builtObj.sectionId || 'prabhat');
          const keyTitle = extractItemTitleText(builtObj) || String(nextNum);
          builtObj.compositeKey = getNitnemCompositeKey(
            getScopeFromCategoryId(scopeStr),
            `${keyTitle} #${nextNum}`
          );
        }
        builtObj.id = `${slotId}-auto-${nextNum}-${Date.now()}-${idx}`;
        if (origNum > 0) autoIncrementNotes.push(`#${origNum}→#${nextNum}`);
        nextItems.push(builtObj);
      } else if (existingIdx >= 0) {
        const keepCanonicalId =
          typeof builtObj.id === 'string' && /^\d+_vani_\d+_\d+$/i.test(builtObj.id)
            ? builtObj.id
            : nextItems[existingIdx].id || builtObj.id;
        nextItems[existingIdx] = {
          ...nextItems[existingIdx],
          ...builtObj,
          id: keepCanonicalId,
        };
      } else {
        nextItems.push(builtObj);
      }
      totalSaved++;
    });

    if (nextItems.length > 0) {
      const sorted = sortItemsAscending(nextItems).sort(strictNumericalCompare);
      const res = await injectSlotJson(slotId, JSON.stringify(sorted, null, 2));
      if (res.ok) touched.push(slotId);
    }
  }

  if (totalSaved === 0 || touched.length === 0) {
    return {
      ok: false,
      savedCount: 0,
      slotsTouched: [],
      summaryHi: '',
      errorHi:
        blockedNoPasteNote ||
        'कोई सहेजने योग्य प्रविष्टि या मान्य मीडिया नहीं मिली। कृपया चयनित स्लॉट के मानक टैग्स जांचें।',
    };
  }

  const autoNote =
    autoIncrementNotes.length > 0
      ? ` (Auto-incremented: ${autoIncrementNotes.slice(0, 5).join(', ')})`
      : '';

  return {
    ok: true,
    savedCount: totalSaved,
    slotsTouched: touched,
    summaryHi: `✨ जादुई सेव सफल! ${touched.length} स्लॉट(स) में ${totalSaved} प्रविष्टियाँ सटीक क्रम में सहेजी गईं!${autoNote}`,
  };
}
