import { NitnemSection } from '../types';
import { MASTER_NITNEM_INDEX } from './nitnemMasterIndex';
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

/**
 * Complete 67-chapter Nitnem Gutka Saheb sections initialized with authentic verses.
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
      let authSec = AUTHENTIC_SECTION_MAP.get(secId) || AUTHENTIC_NITNEM_SECTIONS.find(s => s.id === sub.id || s.id === sub.section_id);
      if (!authSec && AUTHENTIC_NITNEM_SECTIONS[flatIdx]) {
        authSec = AUTHENTIC_NITNEM_SECTIONS[flatIdx];
      }
      flatIdx++;

      if (authSec && authSec.verses && authSec.verses.length > 0) {
        return {
          ...authSec,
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
        title: {
          hi: sub.hindi,
          pb: sub.punjabi,
          en: sub.english || sub.hindi,
        },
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

  const patchedStubs = NITNEM_SECTION_STUBS.filter((sec, idx) => !isSecDeleted(sec, idx)).map((sec) => {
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
  });

  return getInjectedNitnemSections(patchedStubs).filter((sec, idx) => !isSecDeleted(sec, idx));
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
