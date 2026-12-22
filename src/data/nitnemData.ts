import { Language, NitnemSection, NitnemVersePair } from '../types';
import nitnemMasterIndexJson from './nitnem_master_index.json';
import nitnemCleanPart1 from './nitnem_clean.json';
import nitnemCleanPart2 from './nitnem_clean_part2.json';
import { jantriEvents2026 } from './jantri';
import { RAW_CLEARED_TOMBSTONE, getSlotBuiltinOverrides, getSlotDeletedIds } from '../utils/sahebDataStore';
import { stripSmartPasteTags } from '../utils/textSanitizer';
import { devanagariToGurmukhi } from '../services/transliteration';
import { BANDICHHOD_VANDANA_ID, BANDICHHOD_VANDANA_RECORD, BANDICHHOD_VANDANA_TITLE, BANDICHHOD_VANDANA_STANZAS } from './bandichhodVandana';

export interface CanonicalMasterSubChapter {
  id: string;
  title: { hi: string; pb: string; en: string };
}

export interface CanonicalMasterChapter {
  order: number;
  id: string;
  title: { hi: string; pb: string; en: string };
  subChapters?: CanonicalMasterSubChapter[];
}

export interface CanonicalMasterSection {
  sectionNumber: number;
  sectionId: string;
  title: { hi: string; pb: string; en: string };
  chapters: CanonicalMasterChapter[];
}

export interface CanonicalMasterIndex {
  granth: { hi: string; pb: string; en: string };
  slotNumber: number;
  sections: CanonicalMasterSection[];
}

export const NITNEM_MASTER_INDEX_DATA: CanonicalMasterIndex =
  nitnemMasterIndexJson as CanonicalMasterIndex;

export type NitnemMajorCategoryId = NonNullable<NitnemSection['majorCategoryId']>;

export interface MajorGranthCategory {
  id: NitnemMajorCategoryId;
  sectionId: string;
  title: {
    hi: string;
    pb: string;
    en: string;
  };
  iconName: string;
}

const SECTION_ID_TO_MAJOR_CATEGORY: Record<string, { id: NitnemMajorCategoryId; iconName: string }> = {
  vandana: { id: 'vandana', iconName: 'Sun' },
  prabhat: { id: 'prabhat-path', iconName: 'Sun' },
  sandhya: { id: 'sandhya-path', iconName: 'Moon' },
  gayatri: { id: 'gayatri', iconName: 'Sparkles' },
  poono: { id: 'poonam-mahatmya', iconName: 'Moon' },
  chalisa: { id: 'chalisa', iconName: 'Scroll' },
  barahmasi: { id: 'barahmasi', iconName: 'Calendar' },
  teesa: { id: 'teesa-yantra', iconName: 'Shield' },
};

export const MAJOR_GRANTH_CATEGORIES: MajorGranthCategory[] =
  NITNEM_MASTER_INDEX_DATA.sections.map((sec) => {
    const meta = SECTION_ID_TO_MAJOR_CATEGORY[sec.sectionId] || {
      id: 'prabhat-path' as NitnemMajorCategoryId,
      iconName: 'BookOpen',
    };
    return {
      id: meta.id,
      sectionId: sec.sectionId,
      title: {
        hi: sec.title.hi,
        pb: sec.title.pb || sec.title.hi,
        en: sec.title.en || sec.title.hi,
      },
      iconName: meta.iconName,
    };
  });

const MAJOR_CAT_MAP = new Map<string, MajorGranthCategory>(
  MAJOR_GRANTH_CATEGORIES.map((c) => [c.id, c])
);

interface CleanStanzaInput {
  id?: string;
  type?: NitnemVersePair['type'];
  hi?: string[];
  pb?: string[];
  en?: string[];
  lines?: { hi?: string[]; pb?: string[]; en?: string[] };
  bhavarth?: { hi?: string; pb?: string; en?: string };
}

interface CleanChapterInput {
  id: string;
  order?: number;
  groupTitle?: { hi?: string; pb?: string; en?: string };
  title?: { hi?: string; pb?: string; en?: string };
  stanzas?: CleanStanzaInput[];
  bhavarth?: { hi?: string; pb?: string; en?: string };
}

interface CleanSectionInput {
  sectionId: string;
  sectionNumber?: number;
  title?: { hi?: string; pb?: string; en?: string };
  chapters?: CleanChapterInput[];
}

interface CleanJsonDocument {
  sections?: CleanSectionInput[];
}

/**
 * Multi-part chapters in nitnem_clean_part2.json mapped cleanly to the canonical chapter IDs
 * defined in src/data/nitnem_master_index.json.
 */
const MULTI_PART_CLEAN_ID_MAP: Record<string, string[]> = {
  'poono-2': ['poono-2', 'poono-3', 'poono-4', 'poono-5', 'poono-6'],
  'poono-3': ['poono-7'],
  'poono-4': ['poono-8'],
  'poono-5': ['laghu-poono-1', 'laghu-poono-2', 'laghu-poono-3', 'laghu-poono-4', 'laghu-poono-5'],
  'poono-6': ['laghu-poono-7'],
  'poono-7': ['laghu-poono-6'],
  'poono-8': ['barsait-1', 'barsait-2', 'barsait-3'],
  'chalisa-2': ['chalisa-2', 'chalisa-3'],
  'teesa-1': ['tisa-yantra-1'],
};

const CLEAN_CHAPTER_BY_ID: Map<string, CleanChapterInput> = (() => {
  const map = new Map<string, CleanChapterInput>();
  const docs = [nitnemCleanPart1 as CleanJsonDocument, nitnemCleanPart2 as CleanJsonDocument];
  for (const doc of docs) {
    for (const sec of doc.sections || []) {
      for (const ch of sec.chapters || []) {
        if (ch?.id && !map.has(ch.id)) {
          map.set(ch.id, ch);
        }
      }
    }
  }
  return map;
})();

function inferVerseType(chapterId: string, linesHi: string[]): NitnemVersePair['type'] {
  const joined = linesHi.join(' ');
  if (chapterId.endsWith('-1') && (chapterId.startsWith('prabhat-') || chapterId.startsWith('sandhya-') || chapterId.startsWith('poono-') || chapterId.startsWith('chalisa-'))) {
    return 'vandana';
  }
  if (chapterId.endsWith('-2') && (chapterId.startsWith('prabhat-') || chapterId.startsWith('sandhya-'))) {
    return 'mangal';
  }
  if (chapterId.includes('-8-') || chapterId.includes('-17-') || chapterId.endsWith('-10') || chapterId.endsWith('-19')) {
    return 'aarti';
  }
  if (joined.includes('साखी')) return 'sakhi';
  if (joined.includes('सोरठा')) return 'sortha';
  if (joined.includes('दोहा')) return 'doha';
  if (chapterId.startsWith('prabhat-4') || chapterId.startsWith('sandhya-4') || chapterId.startsWith('sandhya-5') || chapterId.startsWith('sandhya-10')) {
    return 'sakhi';
  }
  return 'chaupai';
}

function buildVersesForCanonicalChapter(canonicalId: string): NitnemVersePair[] {
  const sourceIds = MULTI_PART_CLEAN_ID_MAP[canonicalId] || [canonicalId];
  const stanzas: CleanStanzaInput[] = [];

  for (const srcId of sourceIds) {
    const ch = CLEAN_CHAPTER_BY_ID.get(srcId);
    if (ch?.stanzas && Array.isArray(ch.stanzas)) {
      stanzas.push(...ch.stanzas);
    }
  }

  return stanzas.map((st, idx) => {
    const hiLines = (st.hi && st.hi.length > 0 ? st.hi : st.lines?.hi || []).map((l) => String(l));
    const pbLines = (st.pb && st.pb.length > 0 ? st.pb : st.lines?.pb || []).map((l) => String(l));
    const enLines = (st.en && st.en.length > 0 ? st.en : st.lines?.en || []).map((l) => String(l));
    const bh = st.bhavarth;

    return {
      id: st.id || `${canonicalId}-stanza-${idx + 1}`,
      type: st.type || inferVerseType(canonicalId, hiLines),
      lines: {
        hi: hiLines,
        pb: pbLines.length > 0 ? pbLines : hiLines.map((l) => devanagariToGurmukhi(l)),
        en: enLines,
      },
      ...(bh && (bh.hi || bh.pb || bh.en)
        ? {
            bhavarth: {
              hi: bh.hi || '',
              pb: bh.pb || bh.hi || '',
              en: bh.en || '',
            },
            ...(bh.en ? { englishTranslation: bh.en } : {}),
          }
        : {}),
    };
  });
}

/**
 * Complete Nitnem Gutka Saheb sections initialized exclusively from
 * src/data/nitnem_master_index.json + src/data/nitnem_clean.json (+ part2).
 */
export const NITNEM_SECTION_STUBS: NitnemSection[] = (() => {
  const list: NitnemSection[] = [];
  let globalChapterCounter = 0;

  const vandanaVerses: NitnemVersePair[] = (
    Array.isArray(BANDICHHOD_VANDANA_RECORD.verses) && BANDICHHOD_VANDANA_RECORD.verses.length > 0
      ? (BANDICHHOD_VANDANA_RECORD.verses as NitnemVersePair[])
      : BANDICHHOD_VANDANA_STANZAS.map((st) => ({
          id: st.id,
          type: st.type,
          lines: {
            hi: [...st.lines.hi],
            pb: [...st.lines.pb],
            en: [...st.lines.en],
          },
          bhavarth: { ...st.bhavarth },
          englishTranslation: st.bhavarth.en,
        }))
  );

  list.push({
    id: String(BANDICHHOD_VANDANA_RECORD.id || BANDICHHOD_VANDANA_ID),
    majorCategoryId: 'vandana',
    majorCategoryTitle: {
      hi: '०. बंदीछोड़ वंदना',
      pb: '੦. ਬੰਦੀਛੋੜ ਵੰਦਨਾ',
      en: '0. Bandichhod Vandana',
    },
    subGroup: 'बंदीछोड़ वंदना',
    order: 0,
    chapterNumber: 0,
    title: { ...BANDICHHOD_VANDANA_TITLE },
    subtitle: (BANDICHHOD_VANDANA_RECORD.subtitle as NitnemSection['subtitle']) || {
      hi: 'मंगल आरंभ वंदना (६ पद)',
      pb: 'ਮੰਗਲ ਆਰੰਭ ਵੰਦਨਾ (੬ ਪਦ)',
      en: 'Opening Sacred Vandana (6 Stanzas)',
    },
    lifeMessage: (BANDICHHOD_VANDANA_RECORD.lifeMessage as NitnemSection['lifeMessage']) || undefined,
    iconName: 'Sun',
    estimatedMinutes: 3,
    totalVerses: vandanaVerses.length,
    verses: vandanaVerses,
  });

  for (const sec of NITNEM_MASTER_INDEX_DATA.sections) {
    const catMeta = SECTION_ID_TO_MAJOR_CATEGORY[sec.sectionId] || {
      id: 'prabhat-path' as NitnemMajorCategoryId,
      iconName: 'BookOpen',
    };
    const majorCatObj = MAJOR_CAT_MAP.get(catMeta.id);
    const majorCategoryTitle = majorCatObj?.title || {
      hi: sec.title.hi,
      pb: sec.title.pb || sec.title.hi,
      en: sec.title.en || sec.title.hi,
    };

    for (const ch of sec.chapters) {
      const leaves: Array<{
        id: string;
        title: { hi: string; pb: string; en: string };
        groupTitle?: { hi: string; pb: string; en: string };
      }> = ch.subChapters && ch.subChapters.length > 0
        ? ch.subChapters.map((sub) => ({
            id: sub.id,
            title: sub.title,
            groupTitle: ch.title,
          }))
        : [{ id: ch.id, title: ch.title }];

      for (const leaf of leaves) {
        globalChapterCounter += 1;
        const verses = buildVersesForCanonicalChapter(leaf.id);
        const cleanChapter = CLEAN_CHAPTER_BY_ID.get(
          (MULTI_PART_CLEAN_ID_MAP[leaf.id] || [leaf.id])[0]
        );
        const chTitle = {
          hi: leaf.title.hi || cleanChapter?.title?.hi || '',
          pb: leaf.title.pb || cleanChapter?.title?.pb || leaf.title.hi,
          en: leaf.title.en || cleanChapter?.title?.en || leaf.title.hi,
        };

        list.push({
          id: leaf.id,
          majorCategoryId: catMeta.id,
          majorCategoryTitle,
          subGroup: leaf.groupTitle ? leaf.groupTitle.hi : majorCategoryTitle.hi,
          order: ch.order,
          chapterNumber: globalChapterCounter,
          title: chTitle,
          subtitle: leaf.groupTitle
            ? {
                hi: leaf.groupTitle.hi,
                pb: leaf.groupTitle.pb || leaf.groupTitle.hi,
                en: leaf.groupTitle.en || leaf.groupTitle.hi,
              }
            : {
                hi: majorCategoryTitle.hi,
                pb: majorCategoryTitle.pb,
                en: majorCategoryTitle.en,
              },
          iconName: catMeta.iconName,
          estimatedMinutes: Math.max(2, Math.ceil(verses.length * 0.45)),
          totalVerses: verses.length,
          verses,
        });
      }
    }
  }

  return list;
})();

export const AUTHENTIC_NITNEM_SECTIONS: NitnemSection[] = NITNEM_SECTION_STUBS;

function applyAdminOverrideToSection(
  sec: NitnemSection,
  overrides: Record<string, Record<string, unknown>>
): NitnemSection {
  const ov = overrides[sec.id];
  if (!ov) return sec;

  const rawTitle = ov.title as Record<string, string> | string | undefined;
  const titleHi = stripSmartPasteTags(
    typeof rawTitle === 'string' ? rawTitle : rawTitle?.hi || sec.title.hi
  );
  const titlePb = stripSmartPasteTags(
    typeof rawTitle === 'object' && rawTitle?.pb ? rawTitle.pb : sec.title.pb || devanagariToGurmukhi(titleHi)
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
  const linesPbRaw =
    !Array.isArray(rawLines) && Array.isArray(rawLines?.pb)
      ? rawLines.pb.map((l) => stripSmartPasteTags(String(l))).filter(Boolean)
      : [];
  const linesEnRaw =
    !Array.isArray(rawLines) && Array.isArray(rawLines?.en)
      ? rawLines.en.map((l) => stripSmartPasteTags(String(l))).filter(Boolean)
      : [];

  const bhObj = ov.bhavarth as Record<string, string> | string | undefined;
  const bhHi = stripSmartPasteTags(typeof bhObj === 'string' ? bhObj : bhObj?.hi || '');
  const bhPb = stripSmartPasteTags(
    typeof bhObj === 'object' && bhObj?.pb ? bhObj.pb : ''
  );
  const bhEn = stripSmartPasteTags(
    typeof ov.englishTranslation === 'string'
      ? ov.englishTranslation
      : typeof bhObj === 'object' && bhObj?.en
      ? bhObj.en
      : ''
  );

  const rawChintan = (ov.contemplation ?? ov.spiritualEssence ?? ov.chintan) as
    | Record<string, string>
    | string
    | undefined;
  const chintanHi = stripSmartPasteTags(
    typeof rawChintan === 'string' ? rawChintan : rawChintan?.hi || ''
  );
  const chintanPb = stripSmartPasteTags(
    typeof rawChintan === 'object' && rawChintan?.pb
      ? rawChintan.pb
      : chintanHi
      ? devanagariToGurmukhi(chintanHi)
      : ''
  );
  const chintanEn = stripSmartPasteTags(
    typeof rawChintan === 'object' && rawChintan?.en ? rawChintan.en : chintanHi
  );

  const rawShab = ov.shabdarth;
  let parsedShabdarth: NitnemVersePair['shabdarth'] | undefined;
  if (Array.isArray(rawShab) && rawShab.length > 0) {
    const pairs = rawShab
      .map((entry) => {
        if (typeof entry === 'string') {
          const [w, ...rest] = entry.split(/[:\-–—]/);
          return { word: (w || '').trim(), meaning: rest.join(':').trim() };
        }
        if (entry && typeof entry === 'object') {
          const eo = entry as Record<string, unknown>;
          return {
            word: String(eo.word || '').trim(),
            meaning: String(eo.meaning || '').trim(),
          };
        }
        return null;
      })
      .filter((p): p is { word: string; meaning: string } => Boolean(p && p.word));
    if (pairs.length > 0) {
      parsedShabdarth = {
        hi: pairs,
        pb: pairs.map((p) => ({
          word: devanagariToGurmukhi(p.word),
          meaning: devanagariToGurmukhi(p.meaning),
        })),
        en: pairs,
      };
    }
  } else if (rawShab && typeof rawShab === 'object' && !Array.isArray(rawShab)) {
    parsedShabdarth = rawShab as NitnemVersePair['shabdarth'];
  }

  const audioUrl =
    typeof ov.mediaUrl === 'string' && ov.mediaUrl.trim()
      ? ov.mediaUrl.trim()
      : typeof ov.audioUrl === 'string' && ov.audioUrl.trim()
      ? ov.audioUrl.trim()
      : undefined;

  const rawOvVerses = Array.isArray(ov.verses) ? (ov.verses as NitnemVersePair[]) : null;
  const isProtectedCleanFlatOverride =
    /^(prabhat|sandhya|gayatri|poono|chalisa|barahmasi|teesa)-/.test(sec.id) &&
    sec.verses.length > 0 &&
    !rawOvVerses;

  return {
    ...sec,
    title: { hi: titleHi, pb: titlePb, en: titleEn },
    ...(audioUrl ? { audioUrl } : {}),
    ...(rawOvVerses && rawOvVerses.length > 0
      ? {
          totalVerses: rawOvVerses.length,
          verses: rawOvVerses,
        }
      : !isProtectedCleanFlatOverride && linesHi.length > 0
      ? {
          totalVerses: 1,
          verses: [
            {
              id: `${sec.id}-override-v1`,
              type: 'sakhi' as const,
              lines: {
                hi: linesHi,
                pb: linesPbRaw.length === linesHi.length ? linesPbRaw : linesHi.map((l) => devanagariToGurmukhi(l)),
                en: linesEnRaw.length === linesHi.length ? linesEnRaw : linesHi,
              },
              ...(parsedShabdarth ? { shabdarth: parsedShabdarth } : {}),
              bhavarth: {
                hi: bhHi || sec.subtitle?.hi || sec.title.hi,
                pb: bhPb || devanagariToGurmukhi(bhHi || sec.subtitle?.hi || sec.title.hi),
                en: bhEn || bhHi || sec.subtitle?.en || sec.title.en,
              },
              ...(bhEn ? { englishTranslation: bhEn } : {}),
              ...(chintanHi
                ? {
                    spiritualEssence: {
                      hi: chintanHi,
                      pb: chintanPb,
                      en: chintanEn,
                    },
                  }
                : {}),
            },
          ],
        }
      : {}),
  };
}

function resolveNitnemSections(): NitnemSection[] {
  const deletedSet = new Set(
    getSlotDeletedIds(1).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
  );
  const overrides = getSlotBuiltinOverrides(1);

  return NITNEM_SECTION_STUBS
    .filter((sec) => !deletedSet.has(sec.id))
    .map((sec) => applyAdminOverrideToSection(sec, overrides));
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

export interface SmartNitnemRecommendation {
  prahar: 'morning' | 'noon' | 'evening';
  primaryCategoryId: NitnemMajorCategoryId;
  primarySectionId: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  badge: Record<Language, string>;
  isPurnimaToday: boolean;
  purnimaTitle?: Record<Language, string>;
}

export function isDatePurnima(date: Date = new Date()): { isPurnima: boolean; label?: Record<Language, string> } {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const localIso = `${year}-${month}-${day}`;

  const matchedJantri = jantriEvents2026.find(
    (e) =>
      e.date === localIso &&
      (e.type === 'purnima' ||
        e.title.hi.includes('पूर्णिमा') ||
        e.title.en.toLowerCase().includes('purnima'))
  );

  if (matchedJantri) {
    return { isPurnima: true, label: matchedJantri.title };
  }

  const synodicMonth = 29.53058867;
  const refEpochMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const noonUtcMs = Date.UTC(year, date.getMonth(), date.getDate(), 12, 0, 0);
  const daysSinceRef = (noonUtcMs - refEpochMs) / 86400000;
  const lunarAge = ((daysSinceRef % synodicMonth) + synodicMonth) % synodicMonth;
  if (Math.abs(lunarAge - synodicMonth / 2) <= 0.65 && year !== 2026) {
    return {
      isPurnima: true,
      label: {
        hi: 'पावन पूर्णिमा (पूनो पर्व)',
        pb: 'ਪਾਵਨ ਪੂਰਨਮਾਸ਼ੀ (ਪੂਨੋ ਪੁਰਬ)',
        en: 'Sacred Full Moon (Purnima)',
      },
    };
  }

  return { isPurnima: false };
}

export function getSmartNitnemRecommendation(now: Date = new Date()): SmartNitnemRecommendation {
  const hour = now.getHours();
  const minute = now.getMinutes();
  const timeInMinutes = hour * 60 + minute;
  const purnimaInfo = isDatePurnima(now);

  if (timeInMinutes >= 240 && timeInMinutes < 690) {
    return {
      prahar: 'morning',
      primaryCategoryId: 'prabhat-path',
      primarySectionId: 'prabhat-1',
      badge: {
        hi: 'प्रभात बेला • निर्धारित पाठ',
        pb: 'ਪ੍ਰਭਾਤ ਵੇਲਾ • ਨਿਰਧਾਰਤ ਪਾਠ',
        en: 'Morning Hour • Recommended',
      },
      title: {
        hi: '१. प्रभात (प्रातः) पाठ',
        pb: '੧. ਪ੍ਰਭਾਤ (ਪ੍ਰਾਤਹ) ਪਾਠ',
        en: '1. Prabhat (Morning) Path',
      },
      subtitle: {
        hi: 'ब्रह्ममुहूर्त व प्रातःकाल के लिए आरंभ वंदना से समापन वंदना तक नित्य प्रभात पाठ।',
        pb: 'ਸਵੇਰ ਵੇਲੇ ਲਈ ਆਰੰਭ ਵੰਦਨਾ ਤੋਂ ਸਮਾਪਨ ਵੰਦਨਾ ਤੱਕ ਨਿੱਤ ਪ੍ਰਭਾਤ ਪਾਠ।',
        en: 'Begin your auspicious morning with Prabhat Path from Aarambh Vandana to Samapan Vandana.',
      },
      isPurnimaToday: purnimaInfo.isPurnima,
      purnimaTitle: purnimaInfo.label,
    };
  }

  if (timeInMinutes >= 690 && timeInMinutes < 960) {
    return {
      prahar: 'noon',
      primaryCategoryId: 'gayatri',
      primarySectionId: 'gayatri-3',
      badge: {
        hi: 'मध्याह्न बेला • निर्धारित पाठ',
        pb: 'ਦੁਪਹਿਰ ਵੇਲਾ • ਨਿਰਧਾਰਤ ਪਾਠ',
        en: 'Midday Hour • Recommended',
      },
      title: {
        hi: 'मध्याह्न गायत्री (३. गायत्री)',
        pb: 'ਮਧਿਆਹਨ ਗਾਇਤਰੀ (੩. ਗਾਇਤਰੀ)',
        en: 'Madhyahn Gayatri (3. Gayatri)',
      },
      subtitle: {
        hi: 'दोपहर के पावन स्मरण हेतु अचिन्त पुरुष की मध्याह्न गायत्री का पाठ करें।',
        pb: 'ਦੁਪਹਿਰ ਦੇ ਪਵਿੱਤਰ ਸਿਮਰਨ ਲਈ ਮਧਿਆਹਨ ਗਾਇਤਰੀ ਦਾ ਪਾਠ ਕਰੋ।',
        en: 'Recite Madhyahn Gayatri for serene midday contemplation and remembrance.',
      },
      isPurnimaToday: purnimaInfo.isPurnima,
      purnimaTitle: purnimaInfo.label,
    };
  }

  return {
    prahar: 'evening',
    primaryCategoryId: 'sandhya-path',
    primarySectionId: 'sandhya-1',
    badge: {
      hi: 'संध्या बेला • निर्धारित पाठ',
      pb: 'ਸੰਧਿਆ ਵੇਲਾ • ਨਿਰਧਾਰਤ ਪਾਠ',
      en: 'Evening Hour • Recommended',
    },
    title: {
      hi: '२. मूल संध्या पाठ',
      pb: '੨. ਮੂਲ ਸੰਧਿਆ ਪਾਠ',
      en: '2. Mool Sandhya (Evening) Path',
    },
    subtitle: {
      hi: 'सायंकालीन शांति व सतगुरु चरण ध्यान हेतु आरंभ वंदना से मूल संध्या पाठ प्रारंभ करें।',
      pb: 'ਸ਼ਾਮ ਵੇਲੇ ਦੀ ਸ਼ਾਂਤੀ ਤੇ ਸਤਗੁਰੂ ਧਿਆਨ ਲਈ ਮੂਲ ਸੰਧਿਆ ਪਾਠ ਆਰੰਭ ਕਰੋ।',
      en: 'Observe evening twilight devotion with the complete Mool Sandhya Path.',
    },
    isPurnimaToday: purnimaInfo.isPurnima,
    purnimaTitle: purnimaInfo.label,
  };
}
