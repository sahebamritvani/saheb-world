import { MasterGranth, GranthChapter, GranthVerse } from './granthTypes';
import { Sakhi } from '../../types';
import { enrichVerseWith5Steps } from '../../utils/verseEnricher';
import { devanagariToGurmukhi } from '../../services/transliteration';
import { offlineScriptureCache } from '../../services/offlineScriptureCache';
import { KABIR_SAGAR_GRANTH } from './kabirSagar';
import { BIJAK_GRANTH } from './bijakGranth';
import { SHABDAWALI_GRANTH } from './shabdawali';
import { GRANTHAVALI_GRANTH } from './granthavaliGranth';
import { KAR_NAINON_DEEDAR_GRANTH } from './karNainonDeedar';
import { SANTO_SHABDAI_SHABD_GRANTH } from './santoShabdaiShabd';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  getInjectedGranthChapters,
  getSlotIdForGranthSlug,
} from '../../services/adminSlotInjectorStore';
import {
  RAW_CLEARED_TOMBSTONE,
  SAHEB_SLOT_UPDATED_EVENT,
  getSlotBuiltinOverrides,
  getSlotDeletedIds,
  isRawItemDeleted,
} from '../../utils/sahebDataStore';
import { stripSmartPasteTags } from '../../utils/textSanitizer';

export function getSlotNumberForGranthSlug(slug: string): number {
  switch (slug) {
    case 'sakhi-sangrah':
      return 2;
    case 'bijak':
      return 3;
    case 'shabdawali':
      return 4;
    case 'kabir-sagar':
      return 5;
    case 'ulatbaasi':
      return 6;
    case 'granthavali':
      return 7;
    case 'kar-nainon-deedar':
      return 9;
    case 'santo-shabdai-shabd':
      return 10;
    default:
      return 2;
  }
}

function applyOverrideToGranthVerse(
  verse: GranthVerse,
  ov: Record<string, unknown> | undefined
): GranthVerse {
  if (!ov) return verse;
  const rawLines = ov.lines as Record<string, string[]> | string[] | undefined;
  const linesHi = (Array.isArray(rawLines) ? rawLines : Array.isArray(rawLines?.hi) ? rawLines.hi : verse.lines.hi)
    .map((l) => stripSmartPasteTags(String(l)))
    .filter(Boolean);
  const linesPb = (Array.isArray(rawLines) ? linesHi.map((l) => devanagariToGurmukhi(l)) : Array.isArray(rawLines?.pb) ? rawLines.pb : verse.lines.pb)
    .map((l) => stripSmartPasteTags(String(l)))
    .filter(Boolean);
  const linesEn = (Array.isArray(rawLines) ? linesHi : Array.isArray(rawLines?.en) ? rawLines.en : verse.lines.en)
    .map((l) => stripSmartPasteTags(String(l)))
    .filter(Boolean);

  const readTriple = (val: unknown, fallback?: { hi: string; pb: string; en: string }) => {
    if (typeof val === 'string') {
      const hi = stripSmartPasteTags(val);
      return { hi, pb: devanagariToGurmukhi(hi), en: fallback?.en || hi };
    }
    if (val && typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      const hi = stripSmartPasteTags(String(obj.hi ?? fallback?.hi ?? ''));
      const pb = stripSmartPasteTags(String(obj.pb ?? fallback?.pb ?? devanagariToGurmukhi(hi)));
      const en = stripSmartPasteTags(String(obj.en ?? fallback?.en ?? hi));
      return { hi, pb, en };
    }
    return fallback;
  };

  return {
    ...verse,
    lines: {
      hi: linesHi.length > 0 ? linesHi : verse.lines.hi,
      pb: linesPb.length > 0 ? linesPb : verse.lines.pb,
      en: linesEn.length > 0 ? linesEn : verse.lines.en,
    },
    bhavarth: readTriple(ov.bhavarth, verse.bhavarth),
    contemplation: readTriple(ov.contemplation, verse.contemplation),
    practicalApplication: readTriple(ov.practicalApplication, verse.practicalApplication),
    samarpanPrayer: readTriple(ov.samarpanPrayer, verse.samarpanPrayer),
  };
}

function applySlotOverridesAndDeletionsToGranth(
  granth: MasterGranth,
  slotNumber: number
): MasterGranth {
  const deletedSet = new Set(
    getSlotDeletedIds(slotNumber).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
  );
  const overrides = getSlotBuiltinOverrides(slotNumber);
  if (deletedSet.size === 0 && Object.keys(overrides).length === 0) {
    return granth;
  }

  const slotId = getSlotIdForGranthSlug(granth.slug) || undefined;

  const nextChapters = granth.chapters
    .filter(
      (ch, idx) =>
        !isRawItemDeleted(
          {
            id: ch.id,
            sectionId: ch.sectionId,
            title: ch.title?.hi || ch.title?.en || '',
          },
          deletedSet,
          slotId,
          idx
        )
    )
    .map((ch) => {
      const chOverride = overrides[ch.id] as Record<string, unknown> | undefined;
      const rawTitle = chOverride?.title as Record<string, string> | string | undefined;
      const nextTitle = rawTitle
        ? {
            hi: stripSmartPasteTags(typeof rawTitle === 'string' ? rawTitle : rawTitle.hi || ch.title.hi),
            pb: stripSmartPasteTags(
              typeof rawTitle === 'object' && rawTitle.pb ? rawTitle.pb : ch.title.pb
            ),
            en: stripSmartPasteTags(
              typeof rawTitle === 'object' && rawTitle.en ? rawTitle.en : ch.title.en
            ),
          }
        : ch.title;

      const nextVerses = (ch.verses || [])
        .filter(
          (v, vIdx) =>
            !isRawItemDeleted(
              {
                id: String(v.id),
                sectionId: ch.sectionId || ch.id,
                title: v.lines?.hi?.[0] || v.lines?.en?.[0] || '',
              },
              deletedSet,
              slotId,
              vIdx
            )
        )
        .map((v) => {
          const vOv = (overrides[String(v.id)] || chOverride) as Record<string, unknown> | undefined;
          return applyOverrideToGranthVerse(v, vOv);
        });

      return {
        ...ch,
        title: nextTitle,
        verses: nextVerses,
      };
    });

  return {
    ...granth,
    totalChapters: nextChapters.length,
    chapters: nextChapters,
  };
}

function sakhiToGranthVerse(s: Sakhi): GranthVerse {
  return {
    id: s.id,
    type: 'sakhi' as const,
    lines: {
      hi: s.text.hi ? s.text.hi.split('\n') : [''],
      pb: s.text.pb ? s.text.pb.split('\n') : [devanagariToGurmukhi(s.text.hi || '')],
      en: s.text.en ? s.text.en.split('\n') : [s.transliteration || ''],
    },
    shabdarth: s.wordMeanings
      ? {
          hi: s.wordMeanings.hi,
          pb: s.wordMeanings.pb,
          en: s.wordMeanings.en,
        }
      : undefined,
    bhavarth: s.bhavarth
      ? {
          hi: s.bhavarth.hi || '',
          pb: s.bhavarth.pb || devanagariToGurmukhi(s.bhavarth.hi || ''),
          en: s.bhavarth.en || '',
        }
      : undefined,
    contemplation: s.contemplation
      ? {
          hi: s.contemplation.hi || '',
          pb: s.contemplation.pb || devanagariToGurmukhi(s.contemplation.hi || ''),
          en: s.contemplation.en || '',
        }
      : undefined,
    practicalApplication: s.practicalApplication
      ? {
          hi: s.practicalApplication.hi || '',
          pb: s.practicalApplication.pb || devanagariToGurmukhi(s.practicalApplication.hi || ''),
          en: s.practicalApplication.en || '',
        }
      : undefined,
    samarpanPrayer: s.samarpanPrayer
      ? {
          hi: s.samarpanPrayer.hi || '',
          pb: s.samarpanPrayer.pb || devanagariToGurmukhi(s.samarpanPrayer.hi || ''),
          en: s.samarpanPrayer.en || '',
        }
      : undefined,
  };
}

export const SAKHI_SANGRAH_ANG_METADATA = [
  { id: 'ang-1', title: { hi: 'गुरुदेव को अंग', pb: 'ਗੁਰਦੇਵ ਕੋ ਅੰਗ', en: 'Gurudev Ko Ang (The Divine Satguru)' } },
  { id: 'ang-2', count: 22, title: { hi: 'सतगुरु को अंग', pb: 'ਸਤਗੁਰੂ ਕੋ ਅੰਗ', en: 'Satguru Ko Ang (The True Master)' } },
  { id: 'ang-3', title: { hi: 'गुरु पारख को अंग', pb: 'ਗੁਰੂ ਪਰਖ ਕੋ ਅੰਗ', en: 'Guru Parakh Ko Ang (Recognizing the Master)' } },
  { id: 'ang-4', title: { hi: 'गुरु शिष्य हेरा को अंग', pb: 'ਗੁਰੂ ਸਿੱਖ ਹੇਰਾ ਕੋ ਅੰਗ', en: 'Guru Shishya Hera Ko Ang (Disciple Bond)' } },
  { id: 'ang-5', title: { hi: 'निगुरा को अंग', pb: 'ਨਿਗੁਰਾ ਕੋ ਅੰਗ', en: 'Nigura Ko Ang (The Masterless)' } },
  { id: 'ang-6', title: { hi: 'साधु को अंग', pb: 'ਸਾਧੂ ਕੋ ਅੰਗ', en: 'Sadhu Ko Ang (The Holy Saints)' } },
  { id: 'ang-7', title: { hi: 'भेष को अंग', pb: 'ਭੇਖ ਕੋ ਅੰਗ', en: 'Bhesh Ko Ang (Outer Guises)' } },
  { id: 'ang-8', title: { hi: 'भीख को अंग', pb: 'ਭੀਖ ਕੋ ਅੰਗ', en: 'Bheekh Ko Ang (Alms & Begging)' } },
  { id: 'ang-9', title: { hi: 'संगति को अंग', pb: 'ਸੰਗਤਿ ਕੋ ਅੰਗ', en: 'Sangati Ko Ang (Holy Fellowship)' } },
  { id: 'ang-10', title: { hi: 'सेवक को अंग', pb: 'ਸੇਵਕ ਕੋ ਅੰਗ', en: 'Sevak Ko Ang (The Devout Servant)' } },
  { id: 'ang-11', title: { hi: 'दासातन को अंग', pb: 'ਦਾਸਾਤਨ ਕੋ ਅੰਗ', en: 'Dasatan Ko Ang (Humility & Servitude)' } },
  { id: 'ang-12', title: { hi: 'भक्ति को अंग', pb: 'ਭਗਤੀ ਕੋ ਅੰਗ', en: 'Bhakti Ko Ang (Sacred Devotion)' } },
  { id: 'ang-13', title: { hi: 'सुमिरन को अंग', pb: 'ਸਿਮਰਨ ਕੋ ਅੰਗ', en: 'Sumiran Ko Ang (Remembrance of Truth)' } },
  { id: 'ang-14', title: { hi: 'प्रेम को अंग', pb: 'ਪ੍ਰੇਮ ਕੋ ਅੰਗ', en: 'Prem Ko Ang (Divine Love)' } },
  { id: 'ang-15', title: { hi: 'चितावनी को अंग', pb: 'ਚਿਤਾਵਨੀ ਕੋ ਅੰਗ', en: 'Chitawani Ko Ang (Awakening & Counsel)' } },
  { id: 'ang-16', title: { hi: 'उपदेश को अंग', pb: 'ਉਪਦੇਸ਼ ਕੋ ਅੰਗ', en: 'Upadesh Ko Ang (Spiritual Teachings)' } },
  { id: 'ang-17', title: { hi: 'शब्द को अंग', pb: 'ਸ਼ਬਦ ਕੋ ਅੰਗ', en: 'Shabad Ko Ang (The Primordial Sound)' } },
  { id: 'ang-18', title: { hi: 'जीवत मृतक को अंग', pb: 'ਜੀਵਤ ਮ੍ਰਿਤਕ ਕੋ ਅੰਗ', en: 'Jeevat Mritak Ko Ang (Dying to Self)' } },
  { id: 'ang-19', title: { hi: 'काल को अंग', pb: 'ਕਾਲ ਕੋ ਅੰਗ', en: 'Kaal Ko Ang (Time, Karma & Death)' } },
  { id: 'ang-20', title: { hi: 'स्वार्थ को अंग', pb: 'ਸੁਆਰਥ ਕੋ ਅੰਗ', en: 'Swarth Ko Ang (Selfish Illusion)' } },
  { id: 'ang-21', title: { hi: 'परमार्थ को अंग', pb: 'ਪਰਮਾਰਥ ਕੋ ਅੰਗ', en: 'Parmarth Ko Ang (Altruism & Highest Good)' } },
  { id: 'ang-22', title: { hi: 'मन को अंग', pb: 'ਮਨ ਕੋ ਅੰਗ', en: 'Man Ko Ang (Conquering the Mind)' } },
  { id: 'ang-23', title: { hi: 'माया को अंग', pb: 'ਮਾਇਆ ਕੋ ਅੰਗ', en: 'Maya Ko Ang (The Cosmic Illusion)' } },
  { id: 'ang-24', title: { hi: 'मोह को अंग', pb: 'ਮੋਹ ਕੋ ਅੰਗ', en: 'Moh Ko Ang (Worldly Attachments)' } },
  { id: 'ang-25', title: { hi: 'काम को अंग', pb: 'ਕਾਮ ਕੋ ਅੰਗ', en: 'Kaam Ko Ang (Desire & Passion)' } },
  { id: 'ang-26', title: { hi: 'क्रोध को अंग', pb: 'ਕ੍ਰੋਧ ਕੋ ਅੰਗ', en: 'Krodh Ko Ang (Overcoming Anger)' } },
  { id: 'ang-27', title: { hi: 'लोभ को अंग', pb: 'ਲੋਭ ਕੋ ਅੰਗ', en: 'Lobh Ko Ang (Eradicating Greed)' } },
  { id: 'ang-28', title: { hi: 'मद को अंग', pb: 'ਮਦ ਕੋ ਅੰਗ', en: 'Mad Ko Ang (Arrogance & Delusion)' } },
  { id: 'ang-29', title: { hi: 'मान को अंग', pb: 'ਮਾਨ ਕੋ ਅੰਗ', en: 'Maan Ko Ang (Pride & Ego)' } },
  { id: 'ang-30', title: { hi: 'निन्दा को अंग', pb: 'ਨਿੰਦਾ ਕੋ ਅੰਗ', en: 'Ninda Ko Ang (Slander & Defamation)' } },
  { id: 'ang-31', title: { hi: 'कथनी को अंग', pb: 'ਕਥਨੀ ਕੋ ਅੰਗ', en: 'Kathani Ko Ang (Mere Words)' } },
  { id: 'ang-32', title: { hi: 'करनी को अंग', pb: 'ਕਰਨੀ ਕੋ ਅੰਗ', en: 'Karani Ko Ang (Right Action)' } },
  { id: 'ang-33', title: { hi: 'क्रम को अंग', pb: 'ਕ੍ਰਮ ਕੋ ਅੰਗ', en: 'Kram Ko Ang (Disciplined Order)' } },
  { id: 'ang-34', title: { hi: 'भ्रम-विध्वंस को अंग', pb: 'ਭਰਮ-ਬਿਧਵੰਸ ਕੋ ਅੰਗ', en: 'Bhram-Vidhvans Ko Ang (Dispelling Doubt)' } },
  { id: 'ang-35', title: { hi: 'दया को अंग', pb: 'ਦਇਆ ਕੋ ਅੰਗ', en: 'Daya Ko Ang (Universal Compassion)' } },
  { id: 'ang-36', title: { hi: 'दीनता को अंग', pb: 'ਦੀਨਤਾ ਕੋ ਅੰਗ', en: 'Deenta Ko Ang (Meek Devotion)' } },
  { id: 'ang-37', title: { hi: 'सांच को अंग', pb: 'ਸਾਚ ਕੋ ਅੰਗ', en: 'Saanch Ko Ang (Absolute Truth)' } },
  { id: 'ang-38', title: { hi: 'संतोष को अंग', pb: 'ਸੰਤੋਖ ਕੋ ਅੰਗ', en: 'Santosh Ko Ang (Divine Contentment)' } },
  { id: 'ang-39', title: { hi: 'शील को अंग', pb: 'ਸ਼ੀਲ ਕੋ ਅੰਗ', en: 'Sheel Ko Ang (Moral Conduct)' } },
  { id: 'ang-40', title: { hi: 'परोपकार को अंग', pb: 'ਪਰਉਪਕਾਰ ਕੋ ਅੰਗ', en: 'Propakar Ko Ang (Altruism)' } },
  { id: 'ang-41', title: { hi: 'विवेक को अंग', pb: 'ਬਿਬੇਕ ਕੋ ਅੰਗ', en: 'Vivek Ko Ang (Discrimination)' } },
  { id: 'ang-42', title: { hi: 'विचार को अंग', pb: 'ਬਿਚਾਰ ਕੋ ਅੰਗ', en: 'Vichar Ko Ang (Contemplation)' } },
  { id: 'ang-43', title: { hi: 'वैराग्य को अंग', pb: 'ਵੈਰਾਗ ਕੋ ਅੰਗ', en: 'Vairagya Ko Ang (Detachment)' } },
  { id: 'ang-44', title: { hi: 'संतोष-विचार को अंग', pb: 'ਸੰਤੋਖ-ਵਿਚਾਰ ਕੋ ਅੰਗ', en: 'Santosh-Vichar Ko Ang (Serenity & Wisdom)' } },
  { id: 'ang-45', title: { hi: 'सहज को अंग', pb: 'ਸਹਜ ਕੋ ਅੰਗ', en: 'Sahaj Ko Ang (Natural Poise)' } },
  { id: 'ang-46', title: { hi: 'शून्य को अंग', pb: 'ਸੁੰਞ ਕੋ ਅੰਗ', en: 'Shunya Ko Ang (Void & Transcendence)' } },
  { id: 'ang-47', title: { hi: 'अलख को अंग', pb: 'ਅਲਖ ਕੋ ਅੰਗ', en: 'Alakh Ko Ang (The Invisible Lord)' } },
  { id: 'ang-48', title: { hi: 'अमर को अंग', pb: 'ਅਮਰ ਕੋ ਅੰਗ', en: 'Amar Ko Ang (Immortality)' } },
  { id: 'ang-49', title: { hi: 'अभय को अंग', pb: 'ਅਭੈ ਕੋ ਅੰਗ', en: 'Abhay Ko Ang (Fearlessness)' } },
  { id: 'ang-50', title: { hi: 'अचल को अंग', pb: 'ਅਚਲ ਕੋ ਅੰਗ', en: 'Achal Ko Ang (Unshakable Truth)' } },
  { id: 'ang-51', title: { hi: 'अखंड को अंग', pb: 'ਅਖੰਡ ਕੋ ਅੰਗ', en: 'Akhand Ko Ang (Indivisible Essence)' } },
  { id: 'ang-52', title: { hi: 'अद्वैत को अंग', pb: 'ਅਦ੍ਵੈਤ ਕੋ ਅੰਗ', en: 'Advait Ko Ang (Non-Duality)' } },
  { id: 'ang-53', title: { hi: 'अनाहत को अंग', pb: 'ਅਨਾਹਤ ਕੋ ਅੰਗ', en: 'Anahat Ko Ang (Unstruck Melody)' } },
  { id: 'ang-54', title: { hi: 'ज्योति को अंग', pb: 'ਜੋਤਿ ਕੋ ਅੰਗ', en: 'Jyoti Ko Ang (Divine Light)' } },
  { id: 'ang-55', title: { hi: 'तेज को अंग', pb: 'ਤੇਜ ਕੋ ਅੰਗ', en: 'Tej Ko Ang (Radiant Aura)' } },
  { id: 'ang-56', title: { hi: 'रूप को अंग', pb: 'ਰੂਪ ਕੋ ਅੰਗ', en: 'Roop Ko Ang (Divine Form)' } },
  { id: 'ang-57', title: { hi: 'नाम को अंग', pb: 'ਨਾਮ ਕੋ ਅੰਗ', en: 'Naam Ko Ang (The Holy Name)' } },
  { id: 'ang-58', title: { hi: 'सुमिरन-ध्यान को अंग', pb: 'ਸਿਮਰਨ-ਧਿਆਨ ਕੋ ਅੰਗ', en: 'Sumiran-Dhyan Ko Ang (Remembrance & Meditation)' } },
  { id: 'ang-59', title: { hi: 'समाधि को अंग', pb: 'ਸਮਾਧੀ ਕੋ ਅੰਗ', en: 'Samadhi Ko Ang (Absorption in Truth)' } },
  { id: 'ang-60', title: { hi: 'अबिहड़ को अंग', pb: 'ਅਬਿਹੜ ਕੋ ਅੰਗ', en: 'Abihad Ko Ang (The Imperishable Truth)' } },
];

const SAKHI_SANGRAH_CHAPTER_STUBS: GranthChapter[] = SAKHI_SANGRAH_ANG_METADATA.map((ang, idx) => ({
  id: ang.id,
  chapterNumber: idx + 1,
  title: {
    hi: `${idx + 1}. ${ang.title.hi}`,
    pb: `${idx + 1}. ${ang.title.pb}`,
    en: `${idx + 1}. ${ang.title.en}`,
  },
  subtitle: {
    hi: `${ang.title.hi} की पवित्र साखियाँ`,
    pb: `${ang.title.pb} ਦੀਆਂ ਪਾਵਨ ਸਾਖੀਆਂ`,
    en: `Sacred verses of ${ang.title.en}`,
  },
  description: {
    hi: `इस अंग में ${ang.title.hi} से संबंधित पावन साखियाँ एवं बोध वचन संकलित हैं।`,
    pb: `ਇਸ ਅੰਗ ਵਿੱਚ ${ang.title.pb} ਨਾਲ ਸਬੰਧਤ ਪਾਵਨ ਸਾਖੀਆਂ ਹਨ।`,
    en: `This chapter contains sacred couplets exploring ${ang.title.en}.`,
  },
  verses: [],
}));

export const SAKHI_SANGRAH_READER_MASTER_GRANTH_STUB: MasterGranth = {
  id: 'sakhi-sangrah-reader',
  slug: 'sakhi-sangrah',
  title: {
    hi: 'सतगुरु कबीर साखी संग्रह',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਖੀ ਸੰਗ੍ਰਹਿ',
    en: 'Satguru Kabir Sakhi Sangrah',
  },
  shortTitle: {
    hi: 'साखी संग्रह',
    pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ',
    en: 'Sakhi Sangrah',
  },
  subtitle: {
    hi: '६० पावन अंगों का प्रामाणिक ऐतिहासिक संकलन',
    pb: '੬੦ ਪਾਵਨ ਅੰਗਾਂ ਦਾ ਪ੍ਰਮਾਣਿਕ ਇਤਿਹਾਸਕ ਸੰਗ੍ਰਹਿ',
    en: 'Authentic Historical Anthology of 60 Sacred Angas',
  },
  category: 'sakhi',
  iconName: 'BookOpen',
  bannerColor: 'from-amber-800 to-yellow-900',
  accentColor: 'text-amber-700',
  totalChapters: 60,
  estimatedHours: {
    hi: '६० घण्टे स्वाध्याय',
    pb: '੬੦ ਘੰਟੇ ਅਧਿਐਨ',
    en: '60 Hours Study',
  },
  description: {
    hi: 'साखी संग्रह सतगुरु कबीर साहेब की वाणी का सर्वाधिक प्रामाणिक ६० अंगों का शोध संकलन है। इसमें ज्ञान, विवेक, गुरु-भक्ति, नीति और आत्म-साक्षात्कार के पदों का अद्भुत संगम है।',
    pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦਾ ੬੦ ਅੰਗਾਂ ਦਾ ਸਭ ਤੋਂ ਵੱਡਾ ਤੇ ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ ਹੈ।',
    en: "Sakhi Sangrah is the premier spiritual anthology preserving the saint's verses, couplets, and songs across all 60 traditional Angas.",
  },
  chapters: SAKHI_SANGRAH_CHAPTER_STUBS,
};

/**
 * Lightweight catalog metadata (~5 KB). Zero verse bundles loaded at startup!
 */
export const MASTER_GRANTH_CATALOG: MasterGranth[] = [
  SAKHI_SANGRAH_READER_MASTER_GRANTH_STUB,
  {
    id: 'bijak-granth',
    slug: 'bijak',
    title: {
      hi: 'श्री कबीर बीजक (मूल वाणी)',
      pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ (ਮੂਲ ਬਾਣੀ)',
      en: 'Sri Kabir Beejak (Canonical Scripture)',
    },
    shortTitle: { hi: 'श्री कबीर बीजक', pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ', en: 'Sri Kabir Beejak' },
    subtitle: {
      hi: '११ मुख्य अंग — रमैनी, शबद, ज्ञान चौंतीसा, विप्रमतीसी, कहरा, बसंत, साखी आदि',
      pb: '੧੧ ਮੁੱਖ ਅੰਗ — ਰਮੈਣੀ, ਸ਼ਬਦ, ਗਿਆਨ ਚੌਂਤੀਸਾ, ਕਹਰਾ, ਬਸੰਤ, ਸਾਖੀ ਆਦਿ',
      en: '11 Main Sections — Ramaini, Shabad, Gyan Chautisa, Vipramatisi, Kahra, Basant, Sakhi etc.',
    },
    category: 'mool-granth',
    iconName: 'BookOpen',
    bannerColor: 'from-emerald-700 to-teal-800',
    accentColor: 'text-emerald-600',
    totalChapters: 11,
    estimatedHours: { hi: '२५ घण्टे', pb: '੨੫ ਘੰਟੇ', en: '25 Hours' },
    description: {
      hi: 'कबीर पंथ का मूल एवं सर्वाधिक प्रामाणिक ग्रंथ बीजक, जिसमें ११ पावन अंगों का प्रामाणिक संकलन है।',
      pb: 'ਕਬੀਰ ਪੰਥ ਦਾ ਮੂਲ ਅਤੇ ਸਰਬੋਤਮ ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ ਬੀਜਕ।',
      en: 'The premier canonical scripture of Kabir Panth preserving 11 essential sections.',
    },
    chapters: [],
  },
  {
    id: 'kabir-sagar-granth',
    slug: 'kabir-sagar',
    title: {
      hi: 'श्री कबीर सागर (समस्त सागर संग्रह)',
      pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ (ਸਮੁੱਚਾ ਸਾਗਰ ਸੰਗ੍ਰਹਿ)',
      en: 'Sri Kabir Sagar (Ocean of Divine Wisdom)',
    },
    shortTitle: { hi: 'श्री कबीर सागर', pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ', en: 'Sri Kabir Sagar' },
    subtitle: {
      hi: '४२ पावन सागर एवं बोध — सतगुरु कबीर साहेब व धनी धर्मदास साहेब पावन संवाद',
      pb: '੪੨ ਪਾਵਨ ਸਾਗਰ ਤੇ ਬੋਧ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਸੰਵਾਦ',
      en: '42 Sacred Sagaras & Bodhs — Dialogues between Satguru Kabir Saheb and Dhani Dharmadas Saheb',
    },
    category: 'mool-granth',
    iconName: 'Compass',
    bannerColor: 'from-amber-600 to-orange-700',
    accentColor: 'text-amber-600',
    totalChapters: 42,
    estimatedHours: { hi: '४२ घण्टे', pb: '੪੨ ਘੰਟੇ', en: '42 Hours' },
    description: {
      hi: 'श्री कबीर सागर के ४२ दिव्य बोध एवं सागर अध्यायों का प्रामाणिक संवाद संग्रह।',
      pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ ਦੇ ੪੨ ਪਾਵਨ ਬੋਧ ਤੇ ਸਾਗਰ ਅਧਿਆਏ।',
      en: 'Collection of all 42 sacred Bodh & Sagar chapters of Sri Kabir Sagar.',
    },
    chapters: [],
  },
  {
    id: 'shabdawali-granth',
    slug: 'shabdawali',
    title: {
      hi: 'सतगुरु कबीर शब्दावली (१० मुख्य प्रकरण)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ (੧੦ ਮੁੱਖ ਪ੍ਰਕਰਣ)',
      en: 'Satguru Kabir Shabdavali (10 Thematic Sections)',
    },
    shortTitle: { hi: 'शब्दावली', pb: 'ਸ਼ਬਦਾਵਲੀ', en: 'Shabdavali' },
    subtitle: {
      hi: 'चेतावनी, प्रेम, विरह, ज्ञान एवं सुमिरन पदों का पावन रागबद्ध संग्रह',
      pb: 'ਚੇਤਾਵਨੀ, ਪ੍ਰੇਮ, ਬਿਰਹਾ, ਗਿਆਨ ਅਤੇ ਸਿਮਰਨ ਪਦਾਂ ਦਾ ਪਾਵਨ ਸੰਗ੍ਰਹਿ',
      en: 'Sacred Hymns of Awakening, Divine Love, Surati-Shabd Yoga & Satyanaam',
    },
    category: 'shabda',
    iconName: 'Music',
    bannerColor: 'from-amber-700 to-indigo-900',
    accentColor: 'text-amber-700',
    totalChapters: 10,
    estimatedHours: { hi: '२० घण्टੇ', pb: '੨੦ ਘੰਟੇ', en: '20 Hours' },
    description: {
      hi: 'सतगुरु कबीर साहेब की पावन रागबद्ध शब्दावली व भक्ति पदों का अलौकिक संग्रह (१० मुख्य प्रकरण)।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਰਾਗਬੱਧ ਸ਼ਬਦਾਵਲੀ ਤੇ ਭਗਤੀ ਪਦਾਂ ਦਾ ਦੈਵੀ ਸੰਗ੍ਰਹਿ।',
      en: 'Devotional musical hymns and spiritual verses by Satguru Kabir Saheb across 10 vital thematic sections.',
    },
    chapters: [],
  },
  {
    id: 'kabir-granthavali-granth',
    slug: 'granthavali',
    title: {
      hi: 'सतगुरु कबीर ग्रंथावली (१२ मुख्य राग व अंग)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ (੧੨ ਮੁੱਖ ਰਾਗ ਤੇ ਅੰਗ)',
      en: 'Satguru Kabir Granthavali (12 Key Ragas & Sections)',
    },
    shortTitle: { hi: 'कबीर ग्रंथावली', pb: 'ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ', en: 'Kabir Granthavali' },
    subtitle: {
      hi: 'राग-बद्ध पदावली, साखी एवं रमैनी का ऐतिहासिक शोध संकलन',
      pb: 'ਰਾਗ-ਬੱਧ ਪਦਾਵਲੀ, ਸਾਖੀ ਅਤੇ ਰਮੈਣੀ ਦਾ ਪ੍ਰਮਾਣਿਕ ਸੰਗ੍ਰਹਿ',
      en: 'Canonical Research Compilation of Ragas, Sakhis & Ramainis',
    },
    category: 'mool-granth',
    iconName: 'Scroll',
    bannerColor: 'from-amber-700 to-stone-800',
    accentColor: 'text-amber-700',
    totalChapters: 12,
    estimatedHours: { hi: '२४ घण्टे', pb: '੨੪ ਘੰਟੇ', en: '24 Hours' },
    description: {
      hi: 'सतगुरु कबीर ग्रंथावली के १२ पावन अध्याय (राग गौड़ी, रामकली, आसा, सोरठि, भैरव, बिलावल, धनासरी, मारू, केदारा-सारंग, प्रभाती-बसंत, साखियाँ एवं रमैनियाँ)।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਦੇ ੧੨ ਮੁੱਖ ਅਧਿਆਏ।',
      en: '12 sacred chapters of Satguru Kabir Granthavali across classical ragas, sakhis, and ramainis.',
    },
    chapters: [],
  },
  {
    id: 'ulatbaasi-granth',
    slug: 'ulatbaasi',
    title: {
      hi: 'सतगुरु कबीर उलटबांसी ग्रन्थ (२५० गूढ़ पद)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਉਲਟਬਾਂਸੀ ਗ੍ਰੰਥ (੨੫੦ ਗੂੜ੍ਹ ਪਦ)',
      en: 'Satguru Kabir Ulatbaasi Granth (250 Mystic Inversions)',
    },
    shortTitle: {
      hi: 'सतगुरु कबीर उलटबांसी (२५० पद)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਉਲਟਬਾਂਸੀ (੨੫੦ ਪਦ)',
      en: 'Satguru Kabir Ulatbaasi (250 Verses)',
    },
    subtitle: {
      hi: 'गूढ़ आध्यात्मिक रहस्यों एवं प्रतीकात्मक ज्ञान दोहे (२५० पद)',
      pb: 'ਗੂੜ੍ਹ ਪ੍ਰਤੀਕ ਵਿੱਦਿਆ ਤੇ ਅਧਿਆਤਮਕ ਰਹੱਸ',
      en: 'Mystical Symbolic Poetry & Paradoxical Revelations (250 Verses)',
    },
    category: 'rahasya',
    iconName: 'Sparkles',
    bannerColor: 'from-purple-700 to-indigo-800',
    accentColor: 'text-purple-600',
    totalChapters: 10,
    estimatedHours: { hi: '१५ घण्टे', pb: '੧੫ ਘੰਟੇ', en: '15 Hours' },
    description: {
      hi: '२५० गूढ़ उलटबांसी पदों का अर्थ सहित प्रामाणिक संकलन।',
      pb: '੨੫੦ ਗੂੜ੍ਹ ਉਲਟਬਾਂਸੀ ਪਦਾਂ ਦਾ ਅਰਥਾਂ ਸਮੇਤ ਸੰਗ੍ਰਹਿ।',
      en: '250 mystical Ulatbaasi paradox verses with spiritual commentary.',
    },
    chapters: [],
  },
  {
    id: 'kar-nainon-deedar-granth',
    slug: 'kar-nainon-deedar',
    title: {
      hi: 'कर नैनों दीदार (३२ पावन कड़ियाँ)',
      pb: 'ਕਰ ਨੈਨੋਂ ਦੀਦਾਰ (੩੨ ਪਾਵਨ ਕੜੀਆਂ)',
      en: 'Kar Nainon Deedar (32 Sacred Verses)',
    },
    shortTitle: {
      hi: 'कर नैनों दीदार',
      pb: 'ਕਰ ਨੈਨੋਂ ਦੀਦਾਰ',
      en: 'Kar Nainon Deedar',
    },
    subtitle: {
      hi: 'काया-भेद, अनहद नाद एवं विहंगम चाल की ३२ पावन कड़ियाँ',
      pb: 'ਕਾਇਆ ਭੇਦ, ਅਨਹਦ ਨਾਦ ਅਤੇ ਵਿਹੰਗਮ ਚਾਲ ਦੀਆਂ ੩੨ ਪਾਵਨ ਕੜੀਆਂ',
      en: '32 Sacred Stanzas on Inner Ascension & Chakras',
    },
    category: 'rahasya',
    iconName: 'Flower2',
    bannerColor: 'from-amber-700 to-orange-900',
    accentColor: 'text-amber-700',
    totalChapters: 1,
    estimatedHours: { hi: '१ घण्टा', pb: '੧ ਘੰਟਾ', en: '1 Hour' },
    description: {
      hi: 'काया-भेद, नाड़ी-शोधन, दशम द्वार एवं मूलाधार से अनामी धाम तक की पावन वाणी।',
      pb: 'ਕਾਇਆ ਭੇਦ, ਦਸਮ ਦੁਆਰ ਅਤੇ ਮੂਲਾਧਾਰ ਤੋਂ ਅਨਾਮੀ ਧਾਮ ਤੱਕ ਦੀ ਪਾਵਨ ਬਾਣੀ।',
      en: 'Sacred composition illuminating the inner journey up to Anami Dham.',
    },
    chapters: [],
  },
  {
    id: 'santo-shabdai-shabd-granth',
    slug: 'santo-shabdai-shabd',
    title: {
      hi: 'संतो शबदई शबद बखाना (५ शब्द · ५ मुद्रा)',
      pb: 'ਸੰਤੋ ਸ਼ਬਦਈ ਸ਼ਬਦ ਬਖਾਨਾ (੫ ਸ਼ਬਦ · ੫ ਮੁਦ੍ਰਾ)',
      en: 'Santo Shabdai Shabd Bakhana (5 Shabads)',
    },
    shortTitle: {
      hi: 'संतो शबदई शबद बखाना',
      pb: 'ਸੰਤੋ ਸ਼ਬਦਈ ਸ਼ਬਦ ਬਖਾਨਾ',
      en: 'Santo Shabdai Shabd',
    },
    subtitle: {
      hi: 'पंच शब्द, पंच मुद्रा एवं निःअक्षर सत्यनाम तत्व-बोध',
      pb: 'ਪੰਜ ਸ਼ਬਦ, ਪੰਜ ਮੁਦ੍ਰਾ ਅਤੇ ਨਿਃਅੱਖਰ ਸਤਯਨਾਮ ਤੱਤ-ਬੋਧ',
      en: 'Esoteric Exposition of 5 Shabads, 5 Mudras & Satyanaam',
    },
    category: 'rahasya',
    iconName: 'Atom',
    bannerColor: 'from-indigo-700 to-purple-900',
    accentColor: 'text-indigo-700',
    totalChapters: 1,
    estimatedHours: { hi: '४५ मिनट', pb: '੪੫ ਮਿੰਟ', en: '45 Mins' },
    description: {
      hi: 'पांच शब्द, पांच मुद्रा एवं अक्षर से परे निःअक्षर सत्यनाम का प्रामाणिक बोध।',
      pb: 'ਪੰਜ ਸ਼ਬਦ, ਪੰਜ ਮੁਦ੍ਰਾ ਤੇ ਨਿਃਅੱਖਰ ਸਤਯਨਾਮ ਦਾ ਪ੍ਰਮਾਣਿਕ ਬੋਧ।',
      en: 'Profound discourse revealing Nih-Akshar Satyanaam beyond the 5 cosmic sounds.',
    },
    chapters: [],
  },
];

const granthMemoryCache = new Map<string, MasterGranth>();
const angVersesMemoryCache = new Map<string, GranthVerse[]>();

export function clearMasterGranthCaches(): void {
  granthMemoryCache.clear();
  angVersesMemoryCache.clear();
}

if (typeof window !== 'undefined') {
  window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, () => {
    clearMasterGranthCaches();
  });
  window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, () => {
    clearMasterGranthCaches();
  });
  window.addEventListener(SAHEB_DATA_UPDATED_EVENT, () => {
    clearMasterGranthCaches();
  });
  window.addEventListener('storage', (e) => {
    if (
      !e.key ||
      e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
      e.key === 'saheb_world_injected_data_v1' ||
      e.key.startsWith('sahebworld_admin_slot_')
    ) {
      clearMasterGranthCaches();
    }
  });
}

function applyAngOverridesAndDeletes(verses: GranthVerse[], angId: string): GranthVerse[] {
  const deletedSet = new Set(
    getSlotDeletedIds(2).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
  );
  const overrides = getSlotBuiltinOverrides(2);
  if (deletedSet.size === 0 && Object.keys(overrides).length === 0) {
    return verses;
  }
  return verses
    .filter(
      (v, vIdx) =>
        !isRawItemDeleted(
          {
            id: String(v.id),
            sectionId: angId,
            title: v.lines?.hi?.[0] || v.lines?.en?.[0] || '',
          },
          deletedSet,
          'slot-2-sakhi',
          vIdx
        )
    )
    .map((v) =>
      applyOverrideToGranthVerse(v, overrides[String(v.id)] as Record<string, unknown> | undefined)
    );
}

async function loadRawAngVerses(angId: string): Promise<GranthVerse[]> {
  if (angVersesMemoryCache.has(angId)) {
    return angVersesMemoryCache.get(angId)!;
  }

  // Try bounded offline cache first (still enforce live deletions and overrides)
  const cached = await offlineScriptureCache.getCachedChapter<GranthVerse[]>(`granth:sakhi-sangrah:${angId}`);
  if (Array.isArray(cached) && cached.length > 0) {
    const resolvedCached = applyAngOverridesAndDeletes(cached, angId);
    angVersesMemoryCache.set(angId, resolvedCached);
    return resolvedCached;
  }

  let raw: GranthVerse[] = [];
  try {
    switch (angId) {
      case 'ang-1': raw = (await import('./sakhiSangrahAng1')).SAKHI_SANGRAH_ANG_1_VERSES; break;
      case 'ang-2': raw = (await import('./sakhiSangrahAng2')).SAKHI_SANGRAH_ANG_2_VERSES; break;
      case 'ang-3': raw = (await import('./sakhiSangrahAng3')).SAKHI_SANGRAH_ANG_3_VERSES; break;
      case 'ang-4': raw = (await import('./sakhiSangrahAng4')).SAKHI_SANGRAH_ANG_4_VERSES; break;
      case 'ang-5': raw = (await import('./sakhiSangrahAng5')).SAKHI_SANGRAH_ANG_5_VERSES; break;
      case 'ang-6': raw = (await import('./sakhiSangrahAng6')).SAKHI_SANGRAH_ANG_6_VERSES; break;
      case 'ang-7': raw = (await import('./sakhiSangrahAng7')).SAKHI_SANGRAH_ANG_7_VERSES; break;
      case 'ang-8': raw = (await import('./sakhiSangrahAng8')).SAKHI_SANGRAH_ANG_8_VERSES; break;
      case 'ang-9': raw = (await import('./sakhiSangrahAng9')).SAKHI_SANGRAH_ANG_9_VERSES; break;
      case 'ang-10': raw = (await import('./sakhiSangrahAng10')).SAKHI_SANGRAH_ANG_10_VERSES; break;
      case 'ang-11': raw = (await import('./sakhiSangrahAng11')).SAKHI_SANGRAH_ANG_11_VERSES; break;
      case 'ang-12': raw = (await import('./sakhiSangrahAng12')).SAKHI_SANGRAH_ANG_12_VERSES; break;
      case 'ang-13': raw = (await import('./sakhiSangrahAng13')).SAKHI_SANGRAH_ANG_13_VERSES; break;
      case 'ang-14': raw = (await import('./sakhiSangrahAng14')).SAKHI_SANGRAH_ANG_14_VERSES; break;
      case 'ang-15': raw = (await import('./sakhiSangrahAng15')).SAKHI_SANGRAH_ANG_15_VERSES; break;
      case 'ang-16': raw = (await import('../sakhisUpdeshKoAng')).SAKHIS_UPDESH_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-17': raw = (await import('../sakhisShabdKoAng')).SAKHIS_SHABD_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-18': raw = (await import('../sakhisJeevatMritakKoAng')).SAKHIS_JEEVAT_MRITAK_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-19': raw = (await import('../sakhisKaalKoAng')).SAKHIS_KAAL_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-20': raw = (await import('../sakhisSwaarathKoAng')).SAKHIS_SWAARATH_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-21': raw = (await import('../sakhisParmaarthKoAng')).SAKHIS_PARMAARTH_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-22': raw = (await import('../sakhisManKoAng')).SAKHIS_MAN_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-23': raw = (await import('../sakhisMayaKoAng')).SAKHIS_MAYA_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-24': raw = (await import('../sakhisMohKoAng')).SAKHIS_MOH_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-25': raw = (await import('../sakhisKaamKoAng')).SAKHIS_KAAM_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-26': raw = (await import('../sakhisKrodhKoAng')).SAKHIS_KRODH_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-27': raw = (await import('../sakhisLobhKoAng')).SAKHIS_LOBH_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-28': raw = (await import('../sakhisMadKoAng')).SAKHIS_MAD_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-29': raw = (await import('../sakhisMaanKoAng')).SAKHIS_MAAN_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-30': raw = (await import('../sakhisNindaKoAng')).SAKHIS_NINDA_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-31': raw = (await import('../sakhisKathaniKoAng')).SAKHIS_KATHANI_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-32': raw = (await import('../sakhisKaraniKoAng')).SAKHIS_KARANI_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-33': raw = (await import('../sakhisKramKoAng')).SAKHIS_KRAM_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-34': raw = (await import('../sakhisBhramVidhvansKoAng')).SAKHIS_BHRAM_VIDHVANS_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-35': raw = (await import('../sakhisDayaKoAng')).SAKHIS_DAYA_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-36': raw = (await import('../sakhisDeentaKoAng')).SAKHIS_DEENTA_KO_ANG.map(sakhiToGranthVerse); break;
      case 'ang-37': raw = (await import('../sakhisSaanchKoAng')).SAKHIS_SAANCH_KO_ANG.map(sakhiToGranthVerse); break;
    }
  } catch (err) {
    console.warn(`Offline fallback triggered for ${angId}:`, err);
    return [];
  }

  const angMeta = SAKHI_SANGRAH_ANG_METADATA.find((a) => a.id === angId);
  const enriched = raw.map((v) => enrichVerseWith5Steps(v, angMeta?.title.hi || 'साखी संग्रह'));
  const resolved = applyAngOverridesAndDeletes(enriched, angId);
  angVersesMemoryCache.set(angId, resolved);

  // Cache opened chapter safely with LRU cap
  offlineScriptureCache
    .cacheOpenedChapter(`granth:sakhi-sangrah:${angId}`, resolved, angMeta?.title.hi)
    .catch(() => {});

  return resolved;
}

/**
 * Loads a MasterGranth bundle reliably (statically bundled for core scriptures + offline cache fallback).
 */
export async function loadMasterGranth(slug: string): Promise<MasterGranth> {
  if (granthMemoryCache.has(slug)) {
    return granthMemoryCache.get(slug)!;
  }

  let granth: MasterGranth;
  switch (slug) {
    case 'kabir-sagar':
      granth = KABIR_SAGAR_GRANTH;
      break;
    case 'bijak':
      granth = BIJAK_GRANTH;
      break;
    case 'ulatbaasi': {
      const cachedUlat = await offlineScriptureCache.getCachedChapter<MasterGranth>('granth:ulatbaasi:full');
      if (cachedUlat && cachedUlat.chapters && cachedUlat.chapters.length > 0) {
        granth = cachedUlat;
      } else {
        try {
          granth = (await import('./ulatbaasi')).ULATBAASI_GRANTH;
          offlineScriptureCache
            .cacheOpenedChapter('granth:ulatbaasi:full', granth, granth.title.hi)
            .catch(() => {});
        } catch (err) {
          console.warn('Offline fallback triggered for ulatbaasi granth:', err);
          granth =
            MASTER_GRANTH_CATALOG.find((g) => g.slug === 'ulatbaasi') ||
            GRANTHAVALI_GRANTH;
        }
      }
      break;
    }
    case 'shabdawali':
      granth = SHABDAWALI_GRANTH;
      break;
    case 'granthavali':
      granth = GRANTHAVALI_GRANTH;
      break;
    case 'kar-nainon-deedar':
      granth = KAR_NAINON_DEEDAR_GRANTH;
      break;
    case 'santo-shabdai-shabd':
      granth = SANTO_SHABDAI_SHABD_GRANTH;
      break;
    case 'sakhi-sangrah':
    default: {
      // Load first Ang automatically so default view is immediately populated
      const firstAngVerses = await loadRawAngVerses('ang-1');
      granth = {
        ...SAKHI_SANGRAH_READER_MASTER_GRANTH_STUB,
        chapters: SAKHI_SANGRAH_CHAPTER_STUBS.map((ch) =>
          ch.id === 'ang-1' ? { ...ch, verses: firstAngVerses } : ch
        ),
      };
      break;
    }
  }

  // Overlay admin-injected chapters non-destructively while preserving canonical chapter order & existing verses
  const slotId = getSlotIdForGranthSlug(slug);
  if (slotId) {
    const injectedChapters = getInjectedGranthChapters(slotId);
    if (injectedChapters && injectedChapters.length > 0) {
      const mergedBase = granth.chapters.map((baseCh) => ({
        ...baseCh,
        verses: [...(baseCh.verses || [])],
      }));
      const extraChapters: GranthChapter[] = [];

      const findTargetChapterIndex = (inj: GranthChapter): number => {
        const injKeys = [inj.id, inj.sectionId].filter(Boolean).map((s) => String(s).trim());
        const byId = mergedBase.findIndex((bc) =>
          injKeys.some((k) => bc.id === k || (bc.sectionId && bc.sectionId === k))
        );
        if (byId >= 0) return byId;

        const normInjTitle = (inj.title?.hi || '').replace(/^\d+\.\s*/, '').trim().toLowerCase();
        if (slug === 'bijak' && (normInjTitle.includes('बीजक महिमा') || normInjTitle.includes('bijak mahima'))) {
          return 0; // Map legacy Bijak Mahima safely into #1 रमैनी
        }
        if (slug === 'sakhi-sangrah' && (normInjTitle.includes('गुरु को अंग') || normInjTitle.includes('गुरुदेव को अंग') || normInjTitle.includes('guru ko ang'))) {
          return 0; // Map legacy Guru Ko Ang entries safely into #1 गुरुदेव को अंग
        }
        if (normInjTitle) {
          const byTitle = mergedBase.findIndex((bc) => {
            const normBase = (bc.title?.hi || '').replace(/^\d+\.\s*/, '').trim().toLowerCase();
            return normBase === normInjTitle || normBase.includes(normInjTitle) || normInjTitle.includes(normBase);
          });
          if (byTitle >= 0) return byTitle;
        }
        if (slug === 'sakhi-sangrah' && (!inj.sectionId || inj.sectionId.startsWith('slot-2-sakhi-sec-'))) {
          return 0; // Preserve legacy saved Sakhi entries safely inside 1. गुरुदेव को अंग (ang-1)
        }
        return -1;
      };

      injectedChapters.forEach((inj) => {
        const targetIdx = findTargetChapterIndex(inj);
        if (targetIdx >= 0) {
          const target = mergedBase[targetIdx];
          const injVerseIds = new Set(inj.verses.map((v) => String(v.id)));
          const preservedBaseVerses = target.verses.filter((bv) => !injVerseIds.has(String(bv.id)));
          mergedBase[targetIdx] = {
            ...target,
            verses: [...inj.verses, ...preservedBaseVerses],
          };
        } else {
          extraChapters.push(inj);
        }
      });

      const mergedChapters = [...mergedBase, ...extraChapters].map((ch, idx) => ({
        ...ch,
        chapterNumber: idx + 1,
      }));
      granth = {
        ...granth,
        totalChapters: mergedChapters.length,
        chapters: mergedChapters,
      };
    }
  }

  granth = applySlotOverridesAndDeletionsToGranth(granth, getSlotNumberForGranthSlug(slug));
  granthMemoryCache.set(slug, granth);
  return granth;
}

/**
 * Loads a single chapter inside a MasterGranth dynamically (crucial for Sakhi Sangrah's 60 Angas).
 */
export async function loadMasterGranthChapter(granthSlug: string, chapterId: string): Promise<GranthChapter | null> {
  const granth = await loadMasterGranth(granthSlug);
  const targetChapter = granth.chapters.find((c) => c.id === chapterId) || granth.chapters[0] || null;
  if (!targetChapter) return null;

  if (granthSlug === 'sakhi-sangrah' && (!targetChapter.verses || targetChapter.verses.length === 0)) {
    const verses = await loadRawAngVerses(targetChapter.id);
    const updatedChapter: GranthChapter = { ...targetChapter, verses };
    const updatedGranth: MasterGranth = {
      ...granth,
      chapters: granth.chapters.map((c) => (c.id === targetChapter.id ? updatedChapter : c)),
    };
    granthMemoryCache.set(granthSlug, updatedGranth);
    return updatedChapter;
  }

  // Cache non-Sakhi Sangrah opened chapters smoothly
  if (targetChapter.verses && targetChapter.verses.length > 0) {
    offlineScriptureCache
      .cacheOpenedChapter(`granth:${granthSlug}:${targetChapter.id}`, targetChapter.verses, targetChapter.title.hi)
      .catch(() => {});
  }

  return targetChapter;
}

export const ALL_MASTER_GRANTHS: MasterGranth[] = MASTER_GRANTH_CATALOG;
