import { Language, NitnemSection, NitnemVersePair } from '../types';
import nitnemMasterIndexJson from './nitnem_master_index.json';
import nitnemCleanPart1 from './nitnem_clean.json';
import nitnemCleanPart2 from './nitnem_clean_part2.json';
import { jantriEvents2026 } from './jantri';
import { RAW_CLEARED_TOMBSTONE, getSlotBuiltinOverrides, getSlotDeletedIds } from '../utils/sahebDataStore';
import { stripSmartPasteTags } from '../utils/textSanitizer';
import { devanagariToGurmukhi } from '../services/transliteration';
import { BANDICHHOD_VANDANA_ID, BANDICHHOD_VANDANA_TITLE, BANDICHHOD_VANDANA_STANZAS } from './bandichhodVandana';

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

/**
 * Legacy ID aliases preserved only so external deep-links (e.g. Purnima calendar link)
 * resolve directly to the canonical IDs in nitnem_master_index.json.
 */
export const LEGACY_NITNEM_ID_ALIASES: Record<string, string> = {
  'prabhat-aarambh-vandana': 'prabhat-1',
  'prabhat_1': 'prabhat-1',
  'prabhat-mangalacharan': 'prabhat-2',
  'prabhat_2': 'prabhat-2',
  'prabhat-guru-mahima-1': 'prabhat-3-1',
  'prabhat_3a': 'prabhat-3-1',
  'prabhat-guru-mahima-2': 'prabhat-3-2',
  'prabhat_3b': 'prabhat-3-2',
  'prabhat-guru-shatak-saar': 'prabhat-3-3',
  'prabhat_3c': 'prabhat-3-3',
  'prabhat-sandhya-sakhi': 'prabhat-4',
  'prabhat-gyan-gudadi': 'prabhat-5',
  'prabhat-gyan-gudri': 'prabhat-5',
  'prabhat-dhanakshari': 'prabhat-6',
  'prabhat-arjinama': 'prabhat-7',
  'prabhat-aarti-1': 'prabhat-8-1',
  'prabhat-aarti-2': 'prabhat-8-2',
  'prabhat-aarti-3': 'prabhat-8-3',
  'prabhat-aarti-4': 'prabhat-8-4',
  'prabhat-vinati-1': 'prabhat-9-1',
  'prabhat-vinati-2': 'prabhat-9-2',
  'prabhat-pratah-sumiran-aarti': 'prabhat-10',
  'prabhat-shlok-dhyanam': 'prabhat-11',
  'prabhat-vinati': 'prabhat-12',
  'prabhat-samapan-vandana': 'prabhat-13',
  'sandhya-aarambh-vandana': 'sandhya-1',
  'sandhya_1': 'sandhya-1',
  'sandhya-mangalacharan': 'sandhya-2',
  'sandhya-gauri-1': 'sandhya-3-1',
  'sandhya-gauri-2': 'sandhya-3-2',
  'sandhya-gauri-3': 'sandhya-3-3',
  'sandhya-gauri-4': 'sandhya-3-4',
  'sandhya-gauri-5': 'sandhya-3-5',
  'sandhya-prabhat-sandhya-sakhi': 'sandhya-4',
  'sandhya-sumiran-sandhya-sakhi': 'sandhya-5',
  'sandhya-gyan-stotra': 'sandhya-6',
  'sandhya-vigyan-stotra': 'sandhya-7',
  'sandhya-dayasagar-stuti': 'sandhya-8',
  'sandhya-adhik-mahima': 'sandhya-9',
  'sandhya-chetavani-sakhi': 'sandhya-10',
  'sandhya-sat-ka-shabad': 'sandhya-11',
  'sandhya-gyan-gudadi': 'sandhya-12',
  'sandhya-arjinama': 'sandhya-13',
  'sandhya-ashtak-1': 'sandhya-14-1',
  'sandhya-ashtak-2': 'sandhya-14-2',
  'sandhya-ashtak-3': 'sandhya-14-3',
  'sandhya-dhanakshari': 'sandhya-15',
  'sandhya-arjinama-2': 'sandhya-16',
  'sandhya-aarti-1': 'sandhya-17-1',
  'sandhya-aarti-2': 'sandhya-17-2',
  'sandhya-aarti-3': 'sandhya-17-3',
  'sandhya-aarti-4': 'sandhya-17-4',
  'sandhya-vinati-1': 'sandhya-18-1',
  'sandhya-vinati-2': 'sandhya-18-2',
  'sandhya-sandhya-sumiran-aarti': 'sandhya-19',
  'sandhya-shlok-dhyanam': 'sandhya-20',
  'sandhya-vinati': 'sandhya-21',
  'sandhya-samapan-vandana': 'sandhya-22',
  'gayatri-aadi': 'gayatri-1',
  'gayatri_1': 'gayatri-1',
  'gayatri-prabhat': 'gayatri-2',
  'gayatri-madhyahan': 'gayatri-3',
  'gayatri-sandhya': 'gayatri-4',
  'gayatri-madhyan-2': 'gayatri-5',
  'poonam-vandana': 'poono-1',
  'poonam_1': 'poono-1',
  'poonam-vrihat-mahatmya': 'poono-2',
  'poonam-kahra': 'poono-3',
  'poonam-mangal': 'poono-4',
  'poonam-laghu-mahatmya': 'poono-5',
  'poonam-brat-mahatmya': 'poono-6',
  'poonam-sadhan-sumiran': 'poono-7',
  'poonam-barsait-mahatmya': 'poono-8',
  'chalisa-vandana': 'chalisa-1',
  'chalisa-path': 'chalisa-2',
  'barahmasi-path': 'barahmasi-1',
  'teesa-yantra-path': 'teesa-1',
  'tisa-yantra-1': 'teesa-1',
};

export function resolveCanonicalNitnemSectionId(rawId: string): string {
  if (!rawId) return 'prabhat-1';
  if (LEGACY_NITNEM_ID_ALIASES[rawId]) {
    return LEGACY_NITNEM_ID_ALIASES[rawId];
  }
  const lower = rawId.toLowerCase();
  if (LEGACY_NITNEM_ID_ALIASES[lower]) {
    return LEGACY_NITNEM_ID_ALIASES[lower];
  }
  return rawId;
}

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

  globalChapterCounter += 1;
  const vandanaVerses: NitnemVersePair[] = BANDICHHOD_VANDANA_STANZAS.map((st, idx) => ({
    id: st.id,
    type: st.type,
    lines: {
      hi: [...st.lines.hi],
      pb: [...st.lines.pb],
      en: [...st.lines.en],
    },
    bhavarth: { ...st.bhavarth },
    englishTranslation: st.bhavarth.en,
  }));

  list.push({
    id: BANDICHHOD_VANDANA_ID,
    majorCategoryId: 'prabhat-path',
    majorCategoryTitle: {
      hi: 'प्रभात पावन पाठ एवं वंदना',
      pb: 'ਪ੍ਰਭਾਤ ਪਾਵਨ ਪਾਠ ਅਤੇ ਵੰਦਨਾ',
      en: 'Prabhat Sacred Recitation & Vandana',
    },
    subGroup: 'बंदीछोड़ वंदना',
    order: 0,
    chapterNumber: globalChapterCounter,
    title: { ...BANDICHHOD_VANDANA_TITLE },
    subtitle: {
      hi: 'मंगल आरंभ वंदना (६ पद)',
      pb: 'ਮੰਗਲ ਆਰੰਭ ਵੰਦਨਾ (੬ ਪਦ)',
      en: 'Opening Sacred Vandana (6 Stanzas)',
    },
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
  const canonicalTarget = resolveCanonicalNitnemSectionId(id);
  const exact = resolved.find((s) => s.id === canonicalTarget || s.id === id);
  if (exact) return exact;
  const normalized = canonicalTarget.toLowerCase().replace(/[-_]/g, '');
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
