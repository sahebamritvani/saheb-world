import { NitnemSection, NitnemVersePair } from '../types';
import { MASTER_NITNEM_INDEX } from './nitnemMasterIndex';
import nitnemCleanData from './nitnem_clean.json';
import { getInjectedNitnemSections, getNitnemCompositeKey, getScopeFromCategoryId } from '../services/adminSlotInjectorStore';
import { RAW_CLEARED_TOMBSTONE, getSlotBuiltinOverrides, getSlotDeletedIds, isRawItemDeleted } from '../utils/sahebDataStore';
import { stripSmartPasteTags } from '../utils/textSanitizer';
import { devanagariToGurmukhi } from '../services/transliteration';

export interface MajorGranthCategory {
  id: string;
  title: {
    hi: string;
    pb: string;
    en: string;
  };
  iconName: string;
}

export const MAJOR_GRANTH_CATEGORIES: MajorGranthCategory[] = [
  {
    id: 'prabhat-path',
    title: {
      hi: '१. प्रभात (प्रातः) पाठ',
      pb: '੧. ਪ੍ਰਭਾਤ (ਪ੍ਰਾਤਹ) ਪਾਠ',
      en: '1. Prabhat (Morning) Path',
    },
    iconName: 'Sun',
  },
  {
    id: 'sandhya-path',
    title: {
      hi: '२. मूल संध्या पाठ',
      pb: '੨. ਮੂਲ ਸੰਧਿਆ ਪਾਠ',
      en: '2. Mool Sandhya (Evening) Path',
    },
    iconName: 'Moon',
  },
  {
    id: 'gayatri',
    title: {
      hi: '३. गायत्री',
      pb: '੩. ਗਾਇਤਰੀ',
      en: '3. Gayatri',
    },
    iconName: 'Sparkles',
  },
  {
    id: 'poonam-mahatmya',
    title: {
      hi: '४. पूनो महात्म्य पाठ',
      pb: '੪. ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ',
      en: '4. Poonam Mahatmya Path',
    },
    iconName: 'Moon',
  },
  {
    id: 'chalisa',
    title: {
      hi: '५. सतगुरु कबीर चालीसा पाठ',
      pb: '੫. ਸਤਿਗੁਰੂ ਕਬੀਰ ਚਾਲੀਸਾ ਪਾਠ',
      en: '5. Satguru Kabir Chalisa Path',
    },
    iconName: 'Scroll',
  },
  {
    id: 'barahmasi',
    title: {
      hi: '६. बारहमासी पाठ',
      pb: '੬. ਬਾਰਹਮਾਸੀ ਪਾਠ',
      en: '6. Barahmasi Path',
    },
    iconName: 'Calendar',
  },
  {
    id: 'teesa-yantra',
    title: {
      hi: '७. तीसा यंत्र',
      pb: '੭. ਤੀਸਾ ਯੰਤਰ',
      en: '7. Teesa Yantra',
    },
    iconName: 'Shield',
  },
];

const MAJOR_CAT_MAP = new Map(MAJOR_GRANTH_CATEGORIES.map((c) => [c.id, c]));

import { PRABHAT_PATH_SECTIONS } from './nitnem/prabhatPath';
import { SANDHYA_PATH_SECTIONS } from './nitnem/sandhyaPath';
import { GAYATRI_PATH_SECTIONS } from './nitnem/gayatriPath';
import { POONAM_MAHATMYA_SECTIONS } from './nitnem/poonamMahatmya';
import { CHALISA_BARAHMASI_TEESA_SECTIONS } from './nitnem/chalisaBarahmasiTeesa';

export const AUTHENTIC_NITNEM_SECTIONS: NitnemSection[] = [
  ...PRABHAT_PATH_SECTIONS,
  ...SANDHYA_PATH_SECTIONS,
  ...GAYATRI_PATH_SECTIONS,
  ...POONAM_MAHATMYA_SECTIONS,
  ...CHALISA_BARAHMASI_TEESA_SECTIONS,
];

const AUTHENTIC_SECTION_MAP = new Map(AUTHENTIC_NITNEM_SECTIONS.map((sec) => [sec.id, sec]));

interface CleanNitnemStanzaInput {
  id?: string;
  type?: NitnemVersePair['type'];
  lines?: { hi?: string[]; pb?: string[]; en?: string[] };
  bhavarth?: { hi?: string; pb?: string; en?: string };
}

interface CleanNitnemChapterInput {
  id: string;
  order?: number;
  title?: { hi?: string; pb?: string; en?: string };
  lines?: { hi?: string[]; pb?: string[]; en?: string[] };
  stanzas?: CleanNitnemStanzaInput[];
  bhavarth?: { hi?: string; pb?: string; en?: string };
}

interface CleanNitnemSectionInput {
  sectionId: string;
  sectionNumber?: number;
  title?: { hi?: string; pb?: string; en?: string };
  chapters?: CleanNitnemChapterInput[];
}

type NitnemMajorCatId = NonNullable<NitnemSection['majorCategoryId']>;

const CLEAN_SECTION_ID_TO_CATEGORY: Record<string, NitnemMajorCatId> = {
  prabhat: 'prabhat-path',
  sandhya: 'sandhya-path',
  gayatri: 'gayatri',
  poonam: 'poonam-mahatmya',
  chalisa: 'chalisa',
  barahmasi: 'barahmasi',
  teesa: 'teesa-yantra',
};

const CLEAN_CHAPTER_ID_ALIASES: Record<string, string> = {
  'prabhat-1-aarambh-vandana': 'prabhat-aarambh-vandana',
  'prabhat-2-mangalacharan': 'prabhat-mangalacharan',
  'prabhat-3-guru-mahima-1': 'prabhat-guru-mahima-1',
};

function resolveCanonicalCleanChapterId(rawId: string): string {
  if (CLEAN_CHAPTER_ID_ALIASES[rawId]) {
    return CLEAN_CHAPTER_ID_ALIASES[rawId];
  }
  return rawId.replace(/^([a-z]+)-\d+-/, '$1-');
}

function isChhandMarkerLine(line: string): NitnemVersePair['type'] | null {
  const t = line.trim();
  if (!t) return null;
  if (/^[-:\[\s]*सोरठा(\s*\([०-९0-9]+\))?[-:\]\s]*$/i.test(t) || /^[-:\[\s]*Sortha(\s*\([0-9]+\))?[-:\]\s]*$/i.test(t)) {
    return 'sortha';
  }
  if (/^[-:\[\s]*चौपाई(\s*\([०-९0-9]+\))?[-:\]\s]*$/i.test(t) || /^[-:\[\s]*Chaupai(\s*\([0-9]+\))?[-:\]\s]*$/i.test(t)) {
    return 'chaupai';
  }
  if (/^[-:\[\s]*साखी(\s*\([०-९0-9]+\))?[-:\]\s]*$/i.test(t) || /^[-:\[\s]*Sakhi(\s*\([0-9]+\))?[-:\]\s]*$/i.test(t)) {
    return 'sakhi';
  }
  if (/^[-:\[\s]*दोहा(\s*\([०-९0-9]+\))?[-:\]\s]*$/i.test(t) || /^[-:\[\s]*Doha(\s*\([0-9]+\))?[-:\]\s]*$/i.test(t)) {
    return 'doha';
  }
  if (/^[-:\[\s]*(पद|गायत्री|आरती|विनती|अष्टक|मंगल)(\s*\([०-९0-9]+\))?[-:\]\s]*$/i.test(t)) {
    return 'pada';
  }
  return null;
}

function isBareWrapperInvocation(line: string): boolean {
  const t = line.trim();
  return (
    /^[🌹\s।|॥]*(सत्यनाम|ਸਤਯਨਾਮ|satyana?am)[🌹\s।|॥]*$/i.test(t) ||
    /^[🙏\s।|॥]*(साहेब\s*बंदगी\s*साहेब|ਸਾਹੇਬ\s*ਬੰਦਗੀ\s*ਸਾਹੇਬ|saheb\s*banda?gee?\s*saheb)[🙏\s।|॥]*$/i.test(t)
  );
}

function splitSingleLineDoubleCouplet(line: string): string[] {
  const trimmed = line.trim();
  // Detect a complete 2-half Sortha/Sakhi packed onto a single line (comma in half 1 + mid danda + comma + ending danda)
  const match = trimmed.match(/^(.+?,\s*[^।|]+[।|])\s+(.+?,\s*.+?(?:॥|।।|\|\|))\s*$/);
  if (match) {
    return [match[1].trim(), match[2].trim()];
  }
  return [trimmed];
}

function buildVersesFromCleanChapter(
  chapter: CleanNitnemChapterInput,
  canonicalId: string
): NitnemVersePair[] {
  const fallbackAuthVerses = AUTHENTIC_SECTION_MAP.get(canonicalId)?.verses || [];
  const fallbackBhavarth = chapter.bhavarth
    ? {
        hi: chapter.bhavarth.hi || '',
        pb: chapter.bhavarth.pb || chapter.bhavarth.hi || '',
        en: chapter.bhavarth.en || '',
      }
    : undefined;

  if (Array.isArray(chapter.stanzas) && chapter.stanzas.length > 0) {
    return chapter.stanzas.map((st, idx) => {
      const stHi = st.lines?.hi || [];
      const stPb = st.lines?.pb || [];
      const stEn = st.lines?.en || [];
      const bh = st.bhavarth || fallbackBhavarth;
      return {
        id: st.id || `${canonicalId}-clean-${idx + 1}`,
        type: st.type || 'chaupai',
        lines: { hi: stHi, pb: stPb, en: stEn },
        ...(bh
          ? {
              bhavarth: {
                hi: bh.hi || '',
                pb: bh.pb || bh.hi || '',
                en: bh.en || '',
              },
              englishTranslation: bh.en || '',
            }
          : {}),
      };
    });
  }

  const rawHi = chapter.lines?.hi || [];
  const rawPb = chapter.lines?.pb || [];
  const rawEn = chapter.lines?.en || [];
  const maxLen = Math.max(rawHi.length, rawPb.length, rawEn.length);
  if (maxLen === 0) return [];

  const cleanRows: Array<{ hi: string; pb: string; en: string }> = [];
  for (let i = 0; i < maxLen; i++) {
    const h = (rawHi[i] ?? '').trim();
    const p = (rawPb[i] ?? h).trim();
    const e = (rawEn[i] ?? h).trim();
    if (!h && !p && !e) continue;

    // Skip redundant title line at index 0
    if (
      i === 0 &&
      chapter.title?.hi &&
      (h === chapter.title.hi.trim() || h.replace(/\s+/g, '') === chapter.title.hi.replace(/\s+/g, ''))
    ) {
      continue;
    }

    // Skip bare opening/closing wrappers so NitnemGutkaReader doesn't duplicate them
    if (isBareWrapperInvocation(h)) {
      continue;
    }

    cleanRows.push({ hi: h, pb: p, en: e });
  }

  if (cleanRows.length === 0) return [];

  // Invocation-style chapters without chhand markers (e.g. Aarambh Vandana) stay as one unified continuous block
  const hasAnyChhandOrDoubleDanda = cleanRows.some(
    (r) => Boolean(isChhandMarkerLine(r.hi)) || /(?:॥|।।|\|\|)\s*$/.test(r.hi)
  );
  if (!hasAnyChhandOrDoubleDanda) {
    return [
      {
        id: `${canonicalId}-clean-1`,
        type: 'vandana',
        lines: {
          hi: cleanRows.map((r) => r.hi),
          pb: cleanRows.map((r) => r.pb),
          en: cleanRows.map((r) => r.en),
        },
        ...(fallbackBhavarth
          ? {
              bhavarth: fallbackBhavarth,
              englishTranslation: fallbackBhavarth.en,
            }
          : {}),
      },
    ];
  }

  // Group couplet chapters cleanly into 2-line stanzas while preserving inline chhand headers
  const stanzas: NitnemVersePair[] = [];
  let activeType: NitnemVersePair['type'] = 'chaupai';
  let pendingHeader: { hi: string; pb: string; en: string } | null = null;
  let buffer: Array<{ hi: string; pb: string; en: string }> = [];

  const flushBuffer = () => {
    if (buffer.length === 0) return;
    const verseIdx = stanzas.length;
    const hiLines: string[] = [];
    const pbLines: string[] = [];
    const enLines: string[] = [];

    if (pendingHeader) {
      hiLines.push(pendingHeader.hi);
      pbLines.push(pendingHeader.pb);
      enLines.push(pendingHeader.en);
      pendingHeader = null;
    }

    buffer.forEach((row) => {
      hiLines.push(...splitSingleLineDoubleCouplet(row.hi));
      pbLines.push(...splitSingleLineDoubleCouplet(row.pb));
      enLines.push(...splitSingleLineDoubleCouplet(row.en));
    });

    const matchedAuth = fallbackAuthVerses[verseIdx];
    const perStanzaBhav = matchedAuth?.bhavarth || fallbackBhavarth;

    stanzas.push({
      id: matchedAuth?.id || `${canonicalId}-clean-${verseIdx + 1}`,
      type: matchedAuth?.type || activeType,
      lines: {
        hi: hiLines,
        pb: pbLines,
        en: enLines,
      },
      ...(perStanzaBhav
        ? {
            bhavarth: {
              hi: perStanzaBhav.hi || '',
              pb: perStanzaBhav.pb || perStanzaBhav.hi || '',
              en: perStanzaBhav.en || '',
            },
            englishTranslation: perStanzaBhav.en || '',
          }
        : {}),
    });

    buffer = [];
  };

  for (let i = 0; i < cleanRows.length; i++) {
    const row = cleanRows[i];
    const chhandType = isChhandMarkerLine(row.hi);
    if (chhandType) {
      flushBuffer();
      activeType = chhandType;
      pendingHeader = row;
      continue;
    }

    const splitParts = splitSingleLineDoubleCouplet(row.hi);
    if (splitParts.length === 2) {
      flushBuffer();
      buffer.push(row);
      flushBuffer();
      continue;
    }

    buffer.push(row);
    const endsDouble = /(?:॥|।।|\|\|)\s*$/.test(row.hi);
    const nextRow = cleanRows[i + 1];
    const nextIsMarker = nextRow ? Boolean(isChhandMarkerLine(nextRow.hi)) : true;

    // 2 lines per couplet stanza (both in Sakhi/Sortha where line 1 ends with single । and line 2 with ॥,
    // and in Chaupai where each line ends with ॥ and two lines form 1 full stanza)
    if (buffer.length >= 2 || (endsDouble && nextIsMarker)) {
      flushBuffer();
    }
  }
  flushBuffer();

  return stanzas;
}

const CLEAN_NITNEM_CHAPTER_MAP: Map<string, NitnemSection> = (() => {
  const map = new Map<string, NitnemSection>();
  const rawJson = nitnemCleanData as { sections?: CleanNitnemSectionInput[] };
  for (const sec of rawJson.sections || []) {
    const majorCategoryId: NitnemMajorCatId =
      CLEAN_SECTION_ID_TO_CATEGORY[sec.sectionId] ||
      (MAJOR_CAT_MAP.has(sec.sectionId) ? (sec.sectionId as NitnemMajorCatId) : 'prabhat-path');
    const catMeta = MAJOR_CAT_MAP.get(majorCategoryId);
    const majorCategoryTitle = catMeta?.title || {
      hi: sec.title?.hi || '',
      pb: sec.title?.pb || sec.title?.hi || '',
      en: sec.title?.en || sec.title?.hi || '',
    };

    for (const ch of sec.chapters || []) {
      const canonicalId = resolveCanonicalCleanChapterId(ch.id);
      const verses = buildVersesFromCleanChapter(ch, canonicalId);
      const existingAuth = AUTHENTIC_SECTION_MAP.get(canonicalId);
      const chTitle = {
        hi: ch.title?.hi || existingAuth?.title.hi || '',
        pb: ch.title?.pb || existingAuth?.title.pb || ch.title?.hi || '',
        en: ch.title?.en || existingAuth?.title.en || ch.title?.hi || '',
      };

      map.set(canonicalId, {
        id: canonicalId,
        majorCategoryId,
        majorCategoryTitle,
        subGroup: majorCategoryTitle.hi,
        order: ch.order,
        title: chTitle,
        subtitle: existingAuth?.subtitle || {
          hi: 'पावन नितनेम पाठ',
          pb: 'ਪਾਵਨ ਨਿਤਨੇਮ ਪਾਠ',
          en: 'Sacred Nitnem Recitation',
        },
        iconName: catMeta?.iconName || existingAuth?.iconName || 'BookOpen',
        estimatedMinutes: Math.max(3, Math.ceil(verses.length * 0.45)),
        totalVerses: verses.length,
        verses,
        ...(existingAuth?.lifeMessage ? { lifeMessage: existingAuth.lifeMessage } : {}),
      });
    }
  }
  return map;
})();

const MASTER_INDEX_TITLE_BY_SECTION_ID = new Map<string, { hi: string; pb: string; en: string }>();
MASTER_NITNEM_INDEX.granth_suchi.forEach((granth) => {
  granth.sub_chapters.forEach((sub) => {
    const secId = sub.section_id || sub.id;
    MASTER_INDEX_TITLE_BY_SECTION_ID.set(secId, {
      hi: sub.hindi,
      pb: sub.punjabi,
      en: sub.english || sub.hindi,
    });
  });
});

/**
 * Complete 67-chapter Nitnem Gutka Saheb sections initialized cleanly from nitnemMasterIndex.json & nitnem_clean.json.
 */
export const NITNEM_SECTION_STUBS: NitnemSection[] = (() => {
  let flatIdx = 0;
  return MASTER_NITNEM_INDEX.granth_suchi.flatMap((granth) => {
    const catMeta = MAJOR_CAT_MAP.get(granth.major_category_id);
    const majorCategoryTitle = catMeta?.title || {
      hi: granth.hindi_title,
      pb: granth.punjabi_title,
      en: granth.english_title || granth.hindi_title,
    };

    return granth.sub_chapters.map((sub) => {
      const secId = sub.section_id || sub.id;
      const cleanSec = CLEAN_NITNEM_CHAPTER_MAP.get(secId);
      const indexTitle = {
        hi: sub.hindi,
        pb: sub.punjabi,
        en: sub.english || sub.hindi,
      };

      if (cleanSec) {
        flatIdx++;
        return {
          ...cleanSec,
          majorCategoryId: granth.major_category_id,
          majorCategoryTitle,
          subGroup: granth.hindi_title,
        };
      }

      let authSec =
        AUTHENTIC_SECTION_MAP.get(secId) ||
        AUTHENTIC_NITNEM_SECTIONS.find((s) => s.id === sub.id || s.id === sub.section_id);
      if (!authSec && AUTHENTIC_NITNEM_SECTIONS[flatIdx]) {
        authSec = AUTHENTIC_NITNEM_SECTIONS[flatIdx];
      }
      flatIdx++;

      if (authSec && authSec.verses && authSec.verses.length > 0) {
        return {
          ...authSec,
          id: secId,
          title: indexTitle,
          majorCategoryId: granth.major_category_id,
          majorCategoryTitle,
          subGroup: granth.hindi_title,
        };
      }

      return {
        id: secId,
        majorCategoryId: granth.major_category_id,
        majorCategoryTitle,
        subGroup: granth.hindi_title,
        title: indexTitle,
        subtitle: {
          hi: sub.subtitle_hi || 'पावन नितनेम पाठ',
          pb: sub.subtitle_pb || 'ਪਾਵਨ ਨਿਤਨੇਮ ਪਾਠ',
          en: sub.subtitle_en || 'Sacred Nitnem Recitation',
        },
        iconName: catMeta?.iconName || 'BookOpen',
        estimatedMinutes: 5,
        totalVerses: 0,
        verses: [],
      };
    });
  });
})();

function resolveNitnemSections(): NitnemSection[] {
  const deletedSet = new Set(
    getSlotDeletedIds(1).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
  );
  const overrides = getSlotBuiltinOverrides(1);

  const isSecDeleted = (sec: NitnemSection, idx: number): boolean => {
    if (deletedSet.size === 0) return false;
    const scope = getScopeFromCategoryId(sec.majorCategoryId);
    return isRawItemDeleted(
      {
        id: sec.id,
        sectionId: scope,
        compositeKey: getNitnemCompositeKey(scope, sec.title.hi),
        title: sec.title,
      },
      deletedSet,
      'slot-1-nitnem',
      idx
    );
  };

  const applyOverrideToSection = (sec: NitnemSection): NitnemSection => {
    const ov = overrides[sec.id] as Record<string, unknown> | undefined;
    if (!ov) return sec;
    const rawTitle = ov.title as Record<string, string> | string | undefined;
    const titleHi = stripSmartPasteTags(
      typeof rawTitle === 'string' ? rawTitle : rawTitle?.hi || sec.title.hi
    );
    const titlePb = stripSmartPasteTags(
      typeof rawTitle === 'object' && rawTitle?.pb ? rawTitle.pb : devanagariToGurmukhi(titleHi)
    );
    const titleEn = stripSmartPasteTags(
      typeof rawTitle === 'object' && rawTitle?.en ? rawTitle.en : sec.title.en
    );

    const rawLines = ov.lines as Record<string, string[]> | string[] | undefined;
    const linesHi = (
      Array.isArray(rawLines) ? rawLines : Array.isArray(rawLines?.hi) ? rawLines.hi : []
    )
      .map((l) => stripSmartPasteTags(String(l)))
      .filter(Boolean);

    const bhObj = ov.bhavarth as Record<string, string> | string | undefined;
    const bhHi = stripSmartPasteTags(typeof bhObj === 'string' ? bhObj : bhObj?.hi || '');
    const bhEn = stripSmartPasteTags(
      typeof ov.englishTranslation === 'string'
        ? ov.englishTranslation
        : typeof bhObj === 'object' && bhObj?.en
        ? bhObj.en
        : ''
    );

    return {
      ...sec,
      title: { hi: titleHi, pb: titlePb, en: titleEn },
      ...(linesHi.length > 0
        ? {
            totalVerses: 1,
            verses: [
              {
                id: `${sec.id}-override-v1`,
                type: 'sakhi' as const,
                lines: {
                  hi: linesHi,
                  pb: linesHi.map((l) => devanagariToGurmukhi(l)),
                  en: linesHi,
                },
                bhavarth: {
                  hi: bhHi || sec.subtitle?.hi || sec.title.hi,
                  pb: devanagariToGurmukhi(bhHi || sec.subtitle?.hi || sec.title.hi),
                  en: bhEn || bhHi || sec.subtitle?.en || sec.title.en,
                },
              },
            ],
          }
        : {}),
    };
  };

  const patchedStubs = NITNEM_SECTION_STUBS
    .filter((sec, idx) => !isSecDeleted(sec, idx))
    .map(applyOverrideToSection);

  // Merge injected Slot #1 data, then strip legacy chapter 0 (1_vani_0_1 / मंगल आरंभ वंदना)
  // and guarantee clean data from nitnem_clean.json + canonical titles from nitnemMasterIndex.json.
  const injected = getInjectedNitnemSections(patchedStubs).filter(
    (sec, idx) =>
      sec.id !== '1_vani_0_1' &&
      sec.chapterNumber !== 0 &&
      !isSecDeleted(sec, idx)
  );

  return injected.map((sec) => {
    if (overrides[sec.id]) return sec;
    const cleanSec = CLEAN_NITNEM_CHAPTER_MAP.get(sec.id);
    if (cleanSec) {
      return {
        ...sec,
        title: cleanSec.title,
        subtitle: cleanSec.subtitle,
        verses: cleanSec.verses,
        totalVerses: cleanSec.verses.length,
        estimatedMinutes: cleanSec.estimatedMinutes,
      };
    }
    const masterTitle = MASTER_INDEX_TITLE_BY_SECTION_ID.get(sec.id);
    if (masterTitle) {
      return {
        ...sec,
        title: masterTitle,
      };
    }
    return sec;
  });
}

export async function loadNitnemCategorySections(categoryId: string): Promise<NitnemSection[]> {
  const resolved = resolveNitnemSections();
  if (!categoryId || categoryId === 'all') {
    return resolved;
  }
  return resolved.filter((s) => s.majorCategoryId === categoryId);
}

export async function loadAllNitnemSections(): Promise<NitnemSection[]> {
  return resolveNitnemSections();
}

export function getAllNitnemSectionsSync(): NitnemSection[] {
  return resolveNitnemSections();
}

export async function loadNitnemSectionById(id: string): Promise<NitnemSection | undefined> {
  return getNitnemSectionById(id);
}

export function getNitnemSectionById(id: string): NitnemSection | undefined {
  const resolved = resolveNitnemSections();
  if (!id) return resolved[0];
  const exact = resolved.find((s) => s.id === id);
  if (exact) return exact;
  const normalized = id.toLowerCase().replace(/[-_]/g, '');
  return resolved.find((s) => s.id.toLowerCase().replace(/[-_]/g, '') === normalized);
}
