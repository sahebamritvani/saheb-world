import { UlatvasiQuestion, UlatvasiRealm } from '../data/ulatvasiMetadata';
import { getSlotRawJson } from './adminSlotInjectorStore';
import {
  autoCorrectSacredText,
  devanagariToGurmukhi,
  devanagariToRoman,
  enforceCollectivePronouns,
  sanitizeEnglishSacredText,
  stripSmartPasteTags,
} from '../utils/textSanitizer';
import { getSlotBuiltinOverrides, getSlotDeletedIds } from '../utils/sahebDataStore';

export interface UlatbansiSlot6Item {
  id: string;
  number: number;
  realm: UlatvasiRealm;
  titleHi: string;
  titlePb: string;
  titleEn: string;
  verseHi: string;
  versePb: string;
  verseEn: string;
  outwardImageryHi: string;
  outwardImageryPb: string;
  outwardImageryEn: string;
  inwardEssenceHi: string;
  inwardEssencePb: string;
  inwardEssenceEn: string;
  practicalSadhanaHi: string;
  practicalSadhanaPb: string;
  practicalSadhanaEn: string;
  extra?: Record<string, unknown>;
}

export interface UlatbansiUnifiedManagerEntry {
  id: string;
  number: number;
  realm: UlatvasiRealm;
  source: 'builtin' | 'edited' | 'custom';
  item: UlatbansiSlot6Item;
}

export const ULATBANSI_REALM_TITLES: Record<UlatvasiRealm, { hi: string; pb: string; en: string }> = {
  kautuhal: {
    hi: 'कौतूहल (Curiosity)',
    pb: 'ਕੌਤਕ (Curiosity)',
    en: 'Curiosity',
  },
  antaryog: {
    hi: 'अंतर्योग (Yogic)',
    pb: 'ਅੰਤਰਯੋਗ (Yogic)',
    en: 'Yogic',
  },
 'shunya-samadhi': {
    hi: 'शून्य-समाधि (Absolute)',
    pb: 'ਸੁੰਨ-ਸਮਾਧੀ (Absolute)',
    en: 'Absolute',
  },
};

export const ULATBANSI_INTRO_BLOCKS: Record<
 'hi' | 'pb' | 'en',
  Array<{ id: string; heading: string; body: string }>
> = {
  hi: [
    {
      id: 'overview',
      heading: 'पावन ग्रंथ परिचय:',
      body: `'उलटबांसी' सतगुरु कबीर साहेब की वे अद्भुत और रहस्यमयी वाणियाँ हैं, जो सामान्य सांसारिक दृष्टि से उलटी या असंभव प्रतीत होती हैं, किंतु उनके भीतर गहरा आध्यात्मिक और यौगिक सत्य छिपा होता है।`,
    },
    {
      id: 'purpose',
      heading: 'गूढ़ उद्देश्य (एक सत्यनाम):',
      body: `बाहरी जगत की ओर बहती हुई मन और इंद्रियों की धारा को उलटकर (अंतर्मुखी बनाकर) सीधे अपने भीतर स्थित एक 'सत्यनाम' से जोड़ना ही उलटबांसी का वास्तविक रहस्य है।`,
    },
    {
      id: 'method',
      heading: 'पठन विधि:',
      body: `प्रत्येक उलटबांसी के साथ उसका बाह्य उल्टा दृश्य (प्रतीक-अर्थ) और अंतर्मुखी आध्यात्मिक भावार्थ दिया गया है, ताकि हर जिज्ञासु साधक इस गूढ़ ज्ञान को सहजता से समझकर ध्यान में उतर सके।`,
    },
  ],
  pb: [
    {
      id: 'overview',
      heading: 'ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ:',
      body: `'ਉਲਟਬਾਂਸੀ' ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਉਹ ਅਦਭੁਤ ਅਤੇ ਰਹੱਸਮਈ ਬਾਣੀਆਂ ਹਨ, ਜੋ ਆਮ ਸੰਸਾਰਕ ਦ੍ਰਿਸ਼ਟੀ ਤੋਂ ਉਲਟ ਜਾਂ ਅਸੰਭਵ ਪ੍ਰਤੀਤ ਹੁੰਦੀਆਂ ਹਨ, ਪਰ ਉਹਨਾਂ ਦੇ ਅੰਦਰ ਡੂੰਘਾ ਆਤਮਿਕ ਸੱਚ ਲੁਕਿਆ ਹੁੰਦਾ ਹੈ।`,
    },
    {
      id: 'purpose',
      heading: 'ਗੂੜ੍ਹ ਉਦੇਸ਼ (ਇੱਕ ਸਤਯਨਾਮ):',
      body: `ਬਾਹਰੀ ਜਗਤ ਵੱਲ ਵਹਿੰਦੀ ਮਨ ਅਤੇ ਇੰਦਰੀਆਂ ਦੀ ਧਾਰਾ ਨੂੰ ਉਲਟਾ ਕੇ (ਅੰਤਰਮੁਖੀ ਬਣਾ ਕੇ) ਸਿੱਧਾ ਆਪਣੇ ਅੰਦਰ ਵਸਦੇ ਇੱਕ 'ਸਤਯਨਾਮ' ਨਾਲ ਜੋੜਨਾ ਹੀ ਉਲਟਬਾਂਸੀ ਦਾ ਅਸਲ ਭੇਦ ਹੈ।`,
    },
    {
      id: 'method',
      heading: 'ਪੜ੍ਹਨ ਵਿਧੀ:',
      body: `ਹਰ ਉਲਟਬਾਂਸੀ ਦੇ ਨਾਲ ਉਸਦਾ ਬਾਹਰੀ ਪ੍ਰਤੀਕ-ਅਰਥ ਅਤੇ ਅੰਤਰਮੁਖੀ ਆਤਮਿਕ ਭਾਵਅਰਥ ਦਿੱਤਾ ਗਿਆ ਹੈ, ਤਾਂ ਜੋ ਹਰ ਜਗਿਆਸੂ ਸਾਧਕ ਇਸ ਗੂੜ੍ਹ ਗਿਆਨ ਨੂੰ ਸਹਿਜਤਾ ਨਾਲ ਸਮਝ ਸਕੇ।`,
    },
  ],
  en: [
    {
      id: 'overview',
      heading: 'Sacred Scripture Overview:',
      body: `'Ulatbansi' (upside-down mystic verses) are the wondrous, enigmatic compositions of Satguru Kabir Saheb that appear paradoxical to outward worldly eyes, yet conceal profound spiritual and yogic truth within.`,
    },
    {
      id: 'purpose',
      heading: 'Mystic Purpose (One Satyanaam):',
      body: `Reversing the outward flow of the mind and senses—turning awareness inward to unite directly with the single eternal 'Satyanaam' within—is the true secret of Ulatbansi.`,
    },
    {
      id: 'method',
      heading: 'Method of Study:',
      body: `Every Ulatbansi verse is accompanied by its outward symbolic imagery and inward spiritual essence, enabling every seeker to grasp this deep wisdom effortlessly.`,
    },
  ],
};

export function purifyUlatbansiSacredSpelling(text: string, lang: 'hi' | 'pb' | 'en'): string {
  if (!text) return '';
  const cleaned = stripSmartPasteTags(text);
  if (lang === 'hi') {
    const pre = cleaned
      .replace(/सद्गुरु|सदगुरु/g, 'सतगुरु')
      .replace(/सतनाम|सत्नाम/g, 'सत्यनाम')
      .replace(/(?<!गुरु\s+ग्रंथ\s+|जपुजी\s+|सुखमनी\s+|आनंद\s+|रहस\s+)(?:साहब|साहीब|साहिब)/g, 'साहेब');
    return autoCorrectSacredText(pre);
  }
  if (lang === 'pb') {
    return cleaned
      .replace(/ਸਦਗੁਰੂ|ਸਤਿਗੁਰੂ/g, 'ਸਤਗੁਰੂ')
      .replace(/ਸਤਨਾਮ|ਸਤਿਨਾਮ/g, 'ਸਤਯਨਾਮ')
      .replace(/(?<!ਗੁਰੂ\s+ਗ੍ਰੰਥ\s+|ਜਪੁਜੀ\s+|ਸੁਖਮਨੀ\s+|ਅਨੰਦ\s+|ਰਹਰਾਸਿ\s+)ਸਾਹਿਬ/g, 'ਸਾਹੇਬ')
      .replace(/\s+\n/g, '\n')
      .trim();
  }
  return sanitizeEnglishSacredText(cleaned);
}

export function purifyUlatbansiCommentary(text: string, lang: 'hi' | 'pb' | 'en'): string {
  if (!text) return '';
  const spelled = purifyUlatbansiSacredSpelling(text, lang);
  return enforceCollectivePronouns(spelled, lang);
}

function toPbFallback(hiText: string, explicitPb?: string): string {
  if (explicitPb && explicitPb.trim()) {
    return purifyUlatbansiSacredSpelling(explicitPb.trim(), 'pb');
  }
  if (!hiText.trim()) return '';
  return hiText
    .split('\n')
    .map((line) => purifyUlatbansiSacredSpelling(devanagariToGurmukhi(line), 'pb'))
    .join('\n');
}

function toEnFallbackVerse(hiText: string, explicitEn?: string): string {
  if (explicitEn && explicitEn.trim()) {
    return purifyUlatbansiSacredSpelling(explicitEn.trim(), 'en');
  }
  if (!hiText.trim()) return '';
  return hiText
    .split('\n')
    .map((line) => purifyUlatbansiSacredSpelling(devanagariToRoman(line), 'en'))
    .join('\n');
}

function normalizeRealm(raw: unknown): UlatvasiRealm {
  if (raw === 'antaryog' || raw === 'shunya-samadhi' || raw === 'kautuhal') {
    return raw;
  }
  const s = String(raw || '').toLowerCase();
  if (s.includes('antar') || s.includes('yog') || s.includes('अंतर्योग')) return 'antaryog';
  if (s.includes('shunya') || s.includes('samadhi') || s.includes('शून्य') || s.includes('सੁੰਨ')) {
    return 'shunya-samadhi';
  }
  return 'kautuhal';
}

function readLocalizedString(val: unknown): { hi: string; pb: string; en: string } {
  if (typeof val === 'string') {
    return { hi: val.trim(), pb: '', en: '' };
  }
  if (Array.isArray(val)) {
    return { hi: val.map(String).join('\n').trim(), pb: '', en: '' };
  }
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const toStr = (v: unknown) => (Array.isArray(v) ? v.map(String).join('\n') : String(v ?? '')).trim();
    return {
      hi: toStr(obj.hi ?? obj.hindi ?? obj.devanagari),
      pb: toStr(obj.pb ?? obj.pa ?? obj.punjabi ?? obj.gurmukhi),
      en: toStr(obj.en ?? obj.english ?? obj.roman),
    };
  }
  return { hi: '', pb: '', en: '' };
}

function extractLeadingNumber(title: string, id: string): number | null {
  const titleMatch = title.match(/^\s*#?(\d+)\s*[.):\-–]/);
  if (titleMatch) {
    const n = parseInt(titleMatch[1], 10);
    if (Number.isFinite(n) && n > 0) return n;
  }
  const idMatch = id.match(/^ub-(\d+)$/i);
  if (idMatch) {
    const n = parseInt(idMatch[1], 10);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

export function ulatvasiQuestionToSlot6Item(q: UlatvasiQuestion): UlatbansiSlot6Item {
  const num = typeof q.number === 'number' && q.number > 0 ? q.number : 1;
  return {
    id: q.id || `ub-${num}`,
    number: num,
    realm: normalizeRealm(q.realm),
    titleHi: q.title?.hi || `${num}. उलटबांसी पद`,
    titlePb: q.title?.pb || '',
    titleEn: q.title?.en || '',
    verseHi: q.verse?.hi || '',
    versePb: q.verse?.pb || '',
    verseEn: q.verse?.en || '',
    outwardImageryHi: q.literalParadox?.hi || '',
    outwardImageryPb: q.literalParadox?.pb || '',
    outwardImageryEn: q.literalParadox?.en || '',
    inwardEssenceHi: q.mysticalUnveiling?.deepMeaning?.hi || q.clueHint?.hi || '',
    inwardEssencePb: q.mysticalUnveiling?.deepMeaning?.pb || q.clueHint?.pb || '',
    inwardEssenceEn: q.mysticalUnveiling?.deepMeaning?.en || q.clueHint?.en || '',
    practicalSadhanaHi: q.practicalSadhana?.hi || q.mysticalUnveiling?.kabirPhilosophy?.hi || '',
    practicalSadhanaPb: q.practicalSadhana?.pb || q.mysticalUnveiling?.kabirPhilosophy?.pb || '',
    practicalSadhanaEn: q.practicalSadhana?.en || q.mysticalUnveiling?.kabirPhilosophy?.en || '',
  };
}

/**
 * Parses Slot #6 raw JSON (supporting both the rich structured Ulatbansi schema and legacy EasyHindiItem / chapters JSON).
 */
export function parseSlot6RawToItems(rawJson: string): UlatbansiSlot6Item[] {
  if (!rawJson || !rawJson.trim()) return [];
  try {
    const parsed = JSON.parse(rawJson);
    let arr: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.chapters)) arr = obj.chapters;
      else if (Array.isArray(obj.sections)) arr = obj.sections;
      else if (Array.isArray(obj.items)) arr = obj.items;
      else if (Array.isArray(obj.verses)) arr = obj.verses;
    }

    const items: UlatbansiSlot6Item[] = [];
    let customCounter = 251;

    arr.forEach((rawEl, idx) => {
      if (!rawEl || typeof rawEl !== 'object') return;
      const obj = rawEl as Record<string, unknown>;

      // Handle nested legacy chapters with verses[]
      if (Array.isArray(obj.verses) && !obj.verse && !obj.outwardImagery && !obj.inwardEssence) {
        obj.verses.forEach((vEl, vIdx) => {
          if (!vEl || typeof vEl !== 'object') return;
          const vObj = vEl as Record<string, unknown>;
          const lines = readLocalizedString(vObj.lines ?? vObj.verse ?? vObj.text);
          const chTitle = readLocalizedString(obj.title ?? obj.name);
          const bhav = readLocalizedString(vObj.bhavarth ?? obj.bhavarth ?? obj.context);
          const prac = readLocalizedString(vObj.practicalApplication ?? vObj.practicalSadhana);
          const rawId = String(vObj.id || `slot6-legacy-${idx + 1}-${vIdx + 1}`);
          const inferredNum = extractLeadingNumber(chTitle.hi, rawId) ?? customCounter++;
          items.push({
            id: rawId,
            number: inferredNum,
            realm: normalizeRealm(vObj.realm ?? obj.realm),
            titleHi: chTitle.hi || `${inferredNum}. उलटबांसी पद`,
            titlePb: chTitle.pb,
            titleEn: chTitle.en,
            verseHi: lines.hi,
            versePb: lines.pb,
            verseEn: lines.en,
            outwardImageryHi: bhav.hi,
            outwardImageryPb: bhav.pb,
            outwardImageryEn: bhav.en || String(vObj.englishTranslation ?? ''),
            inwardEssenceHi: bhav.hi,
            inwardEssencePb: bhav.pb,
            inwardEssenceEn: bhav.en || String(vObj.englishTranslation ?? ''),
            practicalSadhanaHi: prac.hi,
            practicalSadhanaPb: prac.pb,
            practicalSadhanaEn: prac.en,
          });
        });
        return;
      }

      const titleLoc = readLocalizedString(obj.title ?? obj.name ?? obj.heading);
      const verseLoc = readLocalizedString(obj.verse ?? obj.lines ?? obj.content ?? obj.moolVani);
      const outwardLoc = readLocalizedString(obj.outwardImagery ?? obj.literalParadox ?? obj.outerScene);
      const inwardLoc = readLocalizedString(
        obj.inwardEssence ?? obj.deepMeaning ?? obj.bhavarth ?? obj.context ?? obj.meaning
      );
      const sadhanaLoc = readLocalizedString(
        obj.practicalSadhana ?? obj.practicalApplication ?? obj.sadhana ?? obj.kabirPhilosophy
      );

      const rawId = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : '';
      const parsedNum = Number(obj.number);
      const inferredNum =
        Number.isFinite(parsedNum) && parsedNum > 0
          ? parsedNum
          : extractLeadingNumber(titleLoc.hi, rawId) ?? customCounter++;

      const resolvedId = rawId || (inferredNum <= 250 ? `ub-${inferredNum}` : `ub-${inferredNum}`);
      if (inferredNum >= customCounter) customCounter = inferredNum + 1;

      const fallbackOutwardHi = outwardLoc.hi || inwardLoc.hi;
      const fallbackEn = String(obj.englishTranslation ?? obj.translationEn ?? '').trim();

      const handled = new Set([
 'id', 'number', 'realm', 'title', 'verse', 'lines', 'content', 'moolVani',
 'outwardImagery', 'literalParadox', 'outerScene',
 'inwardEssence', 'deepMeaning', 'bhavarth', 'context', 'meaning',
 'practicalSadhana', 'practicalApplication', 'sadhana', 'kabirPhilosophy',
 'englishTranslation', 'translationEn', 'verses',
      ]);
      const extra: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(obj)) {
        if (!handled.has(k)) extra[k] = v;
      }

      items.push({
        id: resolvedId,
        number: inferredNum,
        realm: normalizeRealm(obj.realm),
        titleHi: titleLoc.hi || `${inferredNum}. उलटबांसी पद`,
        titlePb: titleLoc.pb,
        titleEn: titleLoc.en,
        verseHi: verseLoc.hi,
        versePb: verseLoc.pb,
        verseEn: verseLoc.en,
        outwardImageryHi: fallbackOutwardHi,
        outwardImageryPb: outwardLoc.pb || inwardLoc.pb,
        outwardImageryEn: outwardLoc.en || fallbackEn,
        inwardEssenceHi: inwardLoc.hi || outwardLoc.hi,
        inwardEssencePb: inwardLoc.pb || outwardLoc.pb,
        inwardEssenceEn: inwardLoc.en || fallbackEn,
        practicalSadhanaHi: sadhanaLoc.hi,
        practicalSadhanaPb: sadhanaLoc.pb,
        practicalSadhanaEn: sadhanaLoc.en,
        ...(Object.keys(extra).length > 0 ? { extra } : {}),
      });
    });

    return items;
  } catch {
    return [];
  }
}

export function compileSlot6ItemsToJson(items: UlatbansiSlot6Item[]): string {
  const payload = items.map((it) => {
    const cleanTitleHi = purifyUlatbansiSacredSpelling(it.titleHi.trim(), 'hi');
    const cleanTitlePb = it.titlePb.trim()
      ? purifyUlatbansiSacredSpelling(it.titlePb.trim(), 'pb')
      : '';
    const cleanTitleEn = it.titleEn.trim()
      ? purifyUlatbansiSacredSpelling(it.titleEn.trim(), 'en')
      : '';

    const cleanVerseHi = it.verseHi
      .split('\n')
      .map((l) => purifyUlatbansiSacredSpelling(l, 'hi'))
      .filter(Boolean)
      .join('\n');
    const cleanVersePb = it.versePb.trim()
      ? it.versePb
          .split('\n')
          .map((l) => purifyUlatbansiSacredSpelling(l, 'pb'))
          .filter(Boolean)
          .join('\n')
      : '';
    const cleanVerseEn = it.verseEn.trim()
      ? it.verseEn
          .split('\n')
          .map((l) => purifyUlatbansiSacredSpelling(l, 'en'))
          .filter(Boolean)
          .join('\n')
      : '';

    const outHi = purifyUlatbansiCommentary(it.outwardImageryHi, 'hi');
    const outPb = it.outwardImageryPb.trim()
      ? purifyUlatbansiCommentary(it.outwardImageryPb, 'pb')
      : '';
    const outEn = it.outwardImageryEn.trim()
      ? purifyUlatbansiCommentary(it.outwardImageryEn, 'en')
      : '';

    const inHi = purifyUlatbansiCommentary(it.inwardEssenceHi, 'hi');
    const inPb = it.inwardEssencePb.trim()
      ? purifyUlatbansiCommentary(it.inwardEssencePb, 'pb')
      : '';
    const inEn = it.inwardEssenceEn.trim()
      ? purifyUlatbansiCommentary(it.inwardEssenceEn, 'en')
      : '';

    const sadHi = purifyUlatbansiCommentary(it.practicalSadhanaHi, 'hi');
    const sadPb = it.practicalSadhanaPb.trim()
      ? purifyUlatbansiCommentary(it.practicalSadhanaPb, 'pb')
      : '';
    const sadEn = it.practicalSadhanaEn.trim()
      ? purifyUlatbansiCommentary(it.practicalSadhanaEn, 'en')
      : '';

    const verseLines = cleanVerseHi.split('\n').filter(Boolean);

    return {
      id: it.id,
      number: it.number,
      realm: normalizeRealm(it.realm),
      title: {
        hi: cleanTitleHi,
        ...(cleanTitlePb ? { pb: cleanTitlePb } : {}),
        ...(cleanTitleEn ? { en: cleanTitleEn } : {}),
      },
      verse: {
        hi: cleanVerseHi,
        ...(cleanVersePb ? { pb: cleanVersePb } : {}),
        ...(cleanVerseEn ? { en: cleanVerseEn } : {}),
      },
      // Legacy compatibility fields for Easy mode & getInjectedGranthChapters
      lines: verseLines,
      outwardImagery: {
        hi: outHi,
        ...(outPb ? { pb: outPb } : {}),
        ...(outEn ? { en: outEn } : {}),
      },
      inwardEssence: {
        hi: inHi,
        ...(inPb ? { pb: inPb } : {}),
        ...(inEn ? { en: inEn } : {}),
      },
      practicalSadhana: {
        hi: sadHi,
        ...(sadPb ? { pb: sadPb } : {}),
        ...(sadEn ? { en: sadEn } : {}),
      },
      bhavarth: inHi || outHi,
      ...(inEn || outEn ? { englishTranslation: inEn || outEn } : {}),
      ...(it.extra || {}),
    };
  });

  return JSON.stringify(payload, null, 2);
}

function buildCompactChoice(text: string, fallback: string): string {
  const clean = (text || fallback).replace(/\s+/g, ' ').trim();
  if (clean.length <= 92) return clean;
  return `${clean.slice(0, 89).trim()}...`;
}

function buildDistractorOptions(realm: UlatvasiRealm): { hi: string[]; pb: string[]; en: string[] } {
  if (realm === 'antaryog') {
    return {
      hi: [
 'केवल बाहरी भौतिक व्यायाम व मुद्रा प्रदर्शन',
 'संसार के धन-वैभव और मान-बड़ाई का संग्रह',
 'शास्त्रों का बिना अनुभव के शाब्दिक वाद-विवाद',
      ],
      pb: [
 'ਕੇਵਲ ਬਾਹਰੀ ਸਰੀਰਕ ਕਸਰਤ ਅਤੇ ਵਿਖਾਵਾ',
 'ਸੰਸਾਰਕ ਧਨ-ਦੌਲਤ ਅਤੇ ਮਾਨ-ਵਡਿਆਈ ਦਾ ਸੰਗ੍ਰਹਿ',
 'ਬਿਨਾਂ ਅੰਤਰ-ਅਨੁਭਵ ਦੇ ਕੇਵਲ ਸ਼ਬਦੀ ਬਹਿਸ',
      ],
      en: [
 'Mere outward physical posture without awareness',
 'Accumulation of worldly wealth and fame',
 'Bookish debate devoid of inner realization',
      ],
    };
  }
  if (realm === 'shunya-samadhi') {
    return {
      hi: [
 'भौतिक आकाश की ऊँचाई का बाहरी मापन',
 'माया और अहंकार की बाहरी तुष्टि',
 'केवल इंद्रिय सुख और संसारी कल्पना',
      ],
      pb: [
 'ਭੌਤਿਕ ਅਕਾਸ਼ ਦੀ ਉਚਾਈ ਦਾ ਬਾਹਰੀ ਮਾਪ',
 'ਮਾਇਆ ਅਤੇ ਹਉਮੈ ਦੀ ਬਾਹਰੀ ਸੰਤੁਸ਼ਟੀ',
 'ਕੇਵਲ ਇੰਦਰੀ-ਸੁੱਖ ਅਤੇ ਸੰਸਾਰਕ ਕਲਪਨਾ',
      ],
      en: [
 'Measuring physical altitude in the outer sky',
 'Gratifying egoic pride and worldly illusion',
 'Fleeting sensory indulgence and fantasy',
      ],
    };
  }
  return {
    hi: [
 'बाहरी संसार की असंभव चमत्कारी कथा',
 'केवल शाब्दिक अलंकार और लौकिक वर्णन',
 'बिना विचार के बाहरी कर्मकांड का आडंबर',
    ],
    pb: [
 'ਬਾਹਰੀ ਸੰਸਾਰ ਦੀ ਅਸੰਭਵ ਚਮਤਕਾਰੀ ਕਹਾਣੀ',
 'ਕੇਵਲ ਸ਼ਬਦੀ ਅਲੰਕਾਰ ਅਤੇ ਦੁਨਿਆਵੀ ਵਰਣਨ',
 'ਬਿਨਾਂ ਵਿਵੇਕ ਦੇ ਬਾਹਰੀ ਦਿਖਾਵੇ ਦਾ ਕਰਮਕਾਂਡ',
    ],
    en: [
 'A literal physical impossibility in the outer world',
 'Mere poetic exaggeration without spiritual depth',
 'Mechanical outer ritual devoid of discernment',
    ],
  };
}

function buildQuestionFromSlot6Item(
  item: UlatbansiSlot6Item,
  baseQuestion?: UlatvasiQuestion
): UlatvasiQuestion {
  const num = item.number;
  const realm = normalizeRealm(item.realm || baseQuestion?.realm);
  const realmTitle = ULATBANSI_REALM_TITLES[realm];

  const titleHi = purifyUlatbansiSacredSpelling(
    item.titleHi || baseQuestion?.title.hi || `${num}. उलटबांसी पद`,
 'hi'
  );
  const titlePb = toPbFallback(titleHi, item.titlePb || baseQuestion?.title.pb);
  const titleEn = item.titleEn.trim()
    ? purifyUlatbansiSacredSpelling(item.titleEn.trim(), 'en')
    : baseQuestion?.title.en || purifyUlatbansiSacredSpelling(devanagariToRoman(titleHi), 'en');

  const verseHi = item.verseHi.trim()
    ? item.verseHi
        .split('\n')
        .map((l) => purifyUlatbansiSacredSpelling(l, 'hi'))
        .filter(Boolean)
        .join('\n')
    : baseQuestion?.verse.hi || '';
  const versePb = toPbFallback(
    verseHi,
    item.versePb.trim() || (item.verseHi.trim() ? '' : baseQuestion?.verse.pb)
  );
  const verseEn = toEnFallbackVerse(
    verseHi,
    item.verseEn.trim() || (item.verseHi.trim() ? '' : baseQuestion?.verse.en)
  );

  const outHi = purifyUlatbansiCommentary(
    item.outwardImageryHi || baseQuestion?.literalParadox.hi || 'बाहरी संसार की दृष्टि से यह दृश्य उल्टा प्रतीत होता है।',
 'hi'
  );
  const outPb = item.outwardImageryPb.trim()
    ? purifyUlatbansiCommentary(item.outwardImageryPb, 'pb')
    : item.outwardImageryHi.trim()
    ? enforceCollectivePronouns(toPbFallback(outHi), 'pb')
    : baseQuestion?.literalParadox.pb || enforceCollectivePronouns(toPbFallback(outHi), 'pb');
  const outEn = item.outwardImageryEn.trim()
    ? purifyUlatbansiCommentary(item.outwardImageryEn, 'en')
    : baseQuestion?.literalParadox.en ||
 'To outward worldly eyes this imagery appears inverted, pointing to an inner spiritual paradox.';

  const inHi = purifyUlatbansiCommentary(
    item.inwardEssenceHi || baseQuestion?.mysticalUnveiling.deepMeaning.hi || 'अंतर्मुखी सुरति द्वारा एक सत्यनाम से जुड़ने का पावन रहस्य।',
 'hi'
  );
  const inPb = item.inwardEssencePb.trim()
    ? purifyUlatbansiCommentary(item.inwardEssencePb, 'pb')
    : item.inwardEssenceHi.trim()
    ? enforceCollectivePronouns(toPbFallback(inHi), 'pb')
    : baseQuestion?.mysticalUnveiling.deepMeaning.pb || enforceCollectivePronouns(toPbFallback(inHi), 'pb');
  const inEn = item.inwardEssenceEn.trim()
    ? purifyUlatbansiCommentary(item.inwardEssenceEn, 'en')
    : baseQuestion?.mysticalUnveiling.deepMeaning.en ||
 'Turning awareness inward from sensory distraction to unite with Eternal Satyanaam within.';

  const defaultSadHi =
    baseQuestion?.mysticalUnveiling.kabirPhilosophy?.hi ||
 'हम प्रतिदिन शांत मन से अंतर्मुखी होकर श्वास-श्वास में सत्यनाम का सुमिरन करें।';
  const sadHi = purifyUlatbansiCommentary(item.practicalSadhanaHi || defaultSadHi, 'hi');
  const sadPb = item.practicalSadhanaPb.trim()
    ? purifyUlatbansiCommentary(item.practicalSadhanaPb, 'pb')
    : item.practicalSadhanaHi.trim()
    ? enforceCollectivePronouns(toPbFallback(sadHi), 'pb')
    : baseQuestion?.mysticalUnveiling.kabirPhilosophy?.pb || enforceCollectivePronouns(toPbFallback(sadHi), 'pb');
  const sadEn = item.practicalSadhanaEn.trim()
    ? purifyUlatbansiCommentary(item.practicalSadhanaEn, 'en')
    : baseQuestion?.mysticalUnveiling.kabirPhilosophy?.en ||
 'Let us turn our awareness inward daily and abide in steady remembrance of Satyanaam.';

  const distractors = buildDistractorOptions(realm);
  const hasCustomOptions = Boolean(baseQuestion && baseQuestion.options?.hi?.length >= 4);

  return {
    id: item.id,
    number: num,
    realm,
    realmTitle,
    title: { hi: titleHi, pb: titlePb, en: titleEn },
    verse: { hi: verseHi, pb: versePb, en: verseEn },
    literalParadox: { hi: outHi, pb: outPb, en: outEn },
    clueHint: baseQuestion?.clueHint || {
      hi: outHi,
      pb: outPb,
      en: outEn,
    },
    symbols:
      baseQuestion?.symbols && baseQuestion.symbols.length > 0
        ? baseQuestion.symbols
        : [
            {
              symbol: 'उलटबांसी प्रतीक',
              meaning: {
                hi: buildCompactChoice(inHi, 'अंतर्मुखी सत्यनाम योग'),
                pb: buildCompactChoice(inPb, 'ਅੰਤਰਮੁਖੀ ਸਤਯਨਾਮ ਯੋਗ'),
                en: buildCompactChoice(inEn, 'Inward Satyanaam realization'),
              },
            },
          ],
    question: baseQuestion?.question || {
      hi: `उलटबांसी #${num} का मुख्य अंतर्मुखी आध्यात्मिक रहस्य क्या है?`,
      pb: `ਉਲਟਬਾਂਸੀ #${num} ਦਾ ਮੁੱਖ ਅੰਤਰਮੁਖੀ ਅਧਿਆਤਮਕ ਭੇਦ ਕੀ ਹੈ?`,
      en: `What is the core inward spiritual mystery of Ulatbansi #${num}?`,
    },
    options: hasCustomOptions
      ? baseQuestion!.options
      : {
          hi: [buildCompactChoice(inHi, 'अंतर्मुखी सत्यनाम बोध'), ...distractors.hi],
          pb: [buildCompactChoice(inPb, 'ਅੰਤਰਮੁਖੀ ਸਤਯਨਾਮ ਬੋਧ'), ...distractors.pb],
          en: [buildCompactChoice(inEn, 'Inward realization of Satyanaam'), ...distractors.en],
        },
    correctIndex: hasCustomOptions ? baseQuestion!.correctIndex : 0,
    mysticalUnveiling: {
      headline: {
        hi: titleHi,
        pb: titlePb,
        en: titleEn,
      },
      deepMeaning: { hi: inHi, pb: inPb, en: inEn },
      kabirPhilosophy: { hi: sadHi, pb: sadPb, en: sadEn },
      parakhiInsight: baseQuestion?.mysticalUnveiling.parakhiInsight || {
        hi: 'मन और इंद्रियों को बाहरी भटकाव से उलटकर एक सत्यनाम में स्थिर करना ही पारखी साधना है।',
        pb: 'ਮਨ ਅਤੇ ਇੰਦਰੀਆਂ ਨੂੰ ਬਾਹਰੀ ਭਟਕਣਾ ਤੋਂ ਮੋੜ ਕੇ ਇੱਕ ਸਤਯਨਾਮ ਵਿੱਚ ਟਿਕਾਉਣਾ ਹੀ ਸੱਚੀ ਸਾਧਨਾ ਹੈ।',
        en: 'Turning mind and senses inward to rest in the One Satyanaam is the essence of enlightened practice.',
      },
    },
    practicalSadhana: { hi: sadHi, pb: sadPb, en: sadEn },
    isSlot6Edited: Boolean(baseQuestion),
    isSlot6Custom: !baseQuestion,
    wisdomPoints: baseQuestion?.wisdomPoints || 100,
  };
}

/**
 * Merges saved Slot #6 overrides & new #251+ entries onto the 250 built-in verses
 * without ever losing or wiping any built-in verse.
 */
export function mergeUlatvasiWithSlot6Overrides(baseQuestions: UlatvasiQuestion[]): UlatvasiQuestion[] {
  const deletedSet = new Set(getSlotDeletedIds(6));
  const unifiedOverrides = getSlotBuiltinOverrides(6);
  const raw = getSlotRawJson('slot-6-ulatbaasi');
  const slotItems = raw && raw.trim() ? parseSlot6RawToItems(raw) : [];

  const filteredBase = baseQuestions.filter((q) => !deletedSet.has(q.id));
  if (slotItems.length === 0 && Object.keys(unifiedOverrides).length === 0) {
    return filteredBase;
  }

  const baseById = new Map<string, UlatvasiQuestion>();
  const baseByNum = new Map<number, UlatvasiQuestion>();
  filteredBase.forEach((q) => {
    baseById.set(q.id, q);
    baseByNum.set(q.number, q);
  });

  const overrideByBaseId = new Map<string, UlatbansiSlot6Item>();
  const customAdditions: UlatvasiQuestion[] = [];
  let nextCustomNumber = Math.max(250, ...filteredBase.map((q) => q.number)) + 1;

  for (const sItem of slotItems) {
    if (deletedSet.has(sItem.id)) continue;
    const matchedBase =
      baseById.get(sItem.id) ||
      (!sItem.id.startsWith('slot6-') && sItem.number >= 1 && sItem.number <= 250
        ? baseByNum.get(sItem.number)
        : undefined);

    if (matchedBase) {
      overrideByBaseId.set(matchedBase.id, { ...sItem, id: matchedBase.id, number: matchedBase.number });
    } else {
      const assignedNum = sItem.number >= 251 ? sItem.number : nextCustomNumber++;
      if (assignedNum >= nextCustomNumber) nextCustomNumber = assignedNum + 1;
      customAdditions.push(
        buildQuestionFromSlot6Item({
          ...sItem,
          id: sItem.id || `ub-${assignedNum}`,
          number: assignedNum,
        })
      );
    }
  }

  const mergedBuiltins = filteredBase.map((baseQ) => {
    const ov = overrideByBaseId.get(baseQ.id);
    if (ov) return buildQuestionFromSlot6Item(ov, baseQ);
    const uOv = unifiedOverrides[baseQ.id] as Record<string, unknown> | undefined;
    if (uOv) {
      const parsedSingle = parseSlot6RawToItems(JSON.stringify([uOv]))[0];
      if (parsedSingle) return buildQuestionFromSlot6Item({ ...parsedSingle, id: baseQ.id, number: baseQ.number }, baseQ);
    }
    return baseQ;
  });

  return [...mergedBuiltins, ...customAdditions].sort((a, b) => a.number - b.number);
}

/**
 * Builds the complete unified list (all 250 built-in verses + saved edits + new #251+ entries)
 * for the Admin Data Layer Injector Slot #6 manager.
 */
export function buildAdminUlatbansiManagerList(
  base250: UlatvasiQuestion[],
  rawJson: string
): UlatbansiUnifiedManagerEntry[] {
  const savedItems = parseSlot6RawToItems(rawJson);
  const baseById = new Map<string, UlatvasiQuestion>();
  const baseByNum = new Map<number, UlatvasiQuestion>();
  base250.forEach((q) => {
    baseById.set(q.id, q);
    baseByNum.set(q.number, q);
  });

  const overrideByBaseId = new Map<string, UlatbansiSlot6Item>();
  const customEntries: UlatbansiUnifiedManagerEntry[] = [];
  let nextCustomNumber = Math.max(250, ...base250.map((q) => q.number)) + 1;

  for (const sItem of savedItems) {
    const matchedBase =
      baseById.get(sItem.id) ||
      (!sItem.id.startsWith('slot6-') && sItem.number >= 1 && sItem.number <= 250
        ? baseByNum.get(sItem.number)
        : undefined);

    if (matchedBase) {
      overrideByBaseId.set(matchedBase.id, { ...sItem, id: matchedBase.id, number: matchedBase.number });
    } else {
      const assignedNum = sItem.number >= 251 ? sItem.number : nextCustomNumber++;
      if (assignedNum >= nextCustomNumber) nextCustomNumber = assignedNum + 1;
      const normalizedItem: UlatbansiSlot6Item = {
        ...sItem,
        id: sItem.id || `ub-${assignedNum}`,
        number: assignedNum,
      };
      customEntries.push({
        id: normalizedItem.id,
        number: normalizedItem.number,
        realm: normalizeRealm(normalizedItem.realm),
        source: 'custom',
        item: normalizedItem,
      });
    }
  }

  const builtinEntries: UlatbansiUnifiedManagerEntry[] = base250.map((baseQ) => {
    const ov = overrideByBaseId.get(baseQ.id);
    if (ov) {
      return {
        id: baseQ.id,
        number: baseQ.number,
        realm: normalizeRealm(ov.realm || baseQ.realm),
        source: 'edited',
        item: ov,
      };
    }
    const item = ulatvasiQuestionToSlot6Item(baseQ);
    return {
      id: item.id,
      number: item.number,
      realm: item.realm,
      source: 'builtin',
      item,
    };
  });

  return [...builtinEntries, ...customEntries].sort((a, b) => a.number - b.number);
}
