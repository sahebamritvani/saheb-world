import { SacredMediaItem } from '../services/sacredMediaService';
import { BUILTIN_GALLERY_FRAMES } from '../data/specialSlotBuiltins';
import { mapCloudinaryToLocalAsset, isValidVideoMediaUrl } from '../services/offlineMediaStore';
import {
  getSlotBuiltinOverrides,
  getSlotDeletedIds,
  getSlotItems,
  purifyCommentaryText,
} from './sahebDataStore';
import { stripSmartPasteTags } from './textSanitizer';

export interface SharedPoolImageItem {
  id: string;
  order: number;
  mediaType: 'image';
  imageUrl?: string;
  sacredSvgType?: 'lotus' | 'jyoti' | 'satyalok' | 'chouka';
  tags: string[];
  title: { hi: string; pb: string; en: string };
  subtitle: { hi: string; pb: string; en: string };
  source: 'slot21' | 'slot60' | 'cloud' | 'local' | 'builtin';
  createdAt: number;
}

export interface LocalGalleryEntryInput {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  sacredSvgType?: 'lotus' | 'jyoti' | 'satyalok' | 'chouka';
  tags?: string[];
  createdAt: number;
}

export const SACRED_WALLPAPER_POOL_SEED: Array<{
  id: string;
  order: number;
  imageUrl: string;
  tags: string[];
  title: { hi: string; pb: string; en: string };
  subtitle: { hi: string; pb: string; en: string };
}> = [
  {
    id: 'charoyug-01',
    order: 0,
    imageUrl: '/images/Charoyug_01.webp',
    tags: ['darshan', 'wallpaper', 'teerth', 'charo-yug'],
    title: {
      hi: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
      en: 'Divine Manifestation of Satguru Kabir Saheb Across Four Yugas',
    },
    subtitle: {
      hi: 'सतयुग में सत्यसुकृत, त्रेता में मुनिन्द्र, द्वापर में करुणामय और कलियुग में सतगुरु कबीर साहेब — चारों युगों में सत्यनाम की अखंड अमर ज्योति।',
      pb: 'ਸਤਯੁਗ ਵਿੱਚ ਸਤਯਸੁਕ੍ਰਿਤ, ਤ੍ਰੇਤਾ ਵਿੱਚ ਮੁਨਿੰਦਰ, ਦੁਆਪਰ ਵਿੱਚ ਕਰੁਣਾਮਯ ਤੇ ਕਲਯੁਗ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਅਮਰ ਜੋਤੀ।',
      en: 'Satyasukrit in Satyuga, Munindra in Tretayuga, Karunamaya in Dwaparayuga, and Satguru Kabir Saheb in Kaliyuga — the eternal unbroken flame of Satyanaam across all four ages.',
    },
  },
  {
    id: 'charo_yug_sahebji_01',
    order: 1,
    imageUrl: '/images/charo_yug_sahebji_01.webp',
    tags: ['darshan', 'wallpaper', 'teerth', 'charo-yug'],
    title: {
      hi: 'चारों युगों में साहेब जी के पावन दर्शन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਾਹੇਬ ਜੀ ਦੇ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: 'Sacred Darshan of Saheb Ji Across All Four Yugas',
    },
    subtitle: {
      hi: 'सतयुग, त्रेता, द्वापर और कलियुग — चारों युगों में व्याप्त सतगुरु कबीर साहेब जी की अखंड महिमा, सत्यनाम उपदेश और शाश्वत मार्गदर्शन का दिव्य चित्रण।',
      pb: 'ਸਤਯੁਗ, ਤ੍ਰੇਤਾ, ਦੁਆਪਰ ਅਤੇ ਕਲਯੁਗ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਵਿਆਪਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਅਖੰਡ ਮਹਿਮਾ, ਸਤਯਨਾਮ ਉਪਦੇਸ਼ ਅਤੇ ਅਟੱਲ ਮਾਰਗਦਰਸ਼ਨ ਦਾ ਪਾਵਨ ਚਿੱਤਰਣ।',
      en: 'A divine portrayal of Satguru Kabir Saheb Ji’s eternal glory, Satyanaam grace, and timeless spiritual guidance spanning across Satyuga, Tretayuga, Dwaparayuga, and Kaliyuga.',
    },
  },
  {
    id: 'satguru-ji-02',
    order: 2,
    imageUrl: '/images/Satguru_ji_02.webp',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन २ — करुणा एवं भक्ति स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨ — ਕਰੁਣਾ ਤੇ ਭਗਤੀ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 2 — Grace & Devotion',
    },
    subtitle: {
      hi: 'दया, क्षमा, शील और सत्यनाम सुमिरन की प्रेरणा देते हुए सतगुरु कबीर साहेब जी का शांत, करुणामय एवं पावन स्वरूप।',
      pb: 'ਦਇਆ, ਖਿਮਾ, ਸ਼ੀਲ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਪ੍ਰੇਰਨਾ ਦਿੰਦੇ ਹੋਏ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਸ਼ਾਂਤ, ਕਰੁਣਾਮਯ ਅਤੇ ਪਾਵਨ ਸਰੂਪ।',
      en: 'A serene and compassionate portrayal of Satguru Kabir Saheb inspiring mercy, forgiveness, humility, and steady Satyanaam remembrance.',
    },
  },
  {
    id: 'satguru-ji-03',
    order: 3,
    imageUrl: '/images/Satguru_ji_03.webp',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ३ — परम पावन स्वरूप झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩ — ਪਰਮ ਪਾਵਨ ਸਰੂਪ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 3 — Pawan Swaroop',
    },
    subtitle: {
      hi: 'अमरलोक के दाता बंदीछोड़ सतगुरु कबीर साहेब जी का तेजस्वी एवं कल्याणकारी स्वरूप, जो साधक के अंतर्मन में शांति और निर्भयता का संचार करता है।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਦਾਤਾ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਤੇਜੱਸਵੀ ਅਤੇ ਕਲਿਆਣਕਾਰੀ ਸਰੂਪ, ਜੋ ਸਾਧਕ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਨਿਰਭੈਤਾ ਭਰਦਾ ਹੈ।',
      en: 'A radiant darshan of Bandichhod Satguru Kabir Saheb, Bestower of Amarlok, awakening inner stillness and fearless devotion within the seeker.',
    },
  },
  {
    id: 'satguru-ji-04',
    order: 4,
    imageUrl: '/images/Satguruji_04.webp',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ४ — अनंत ज्ञान एवं ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪ — ਅਨੰਤ ਗਿਆਨ ਤੇ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 4 — Eternal Wisdom & Meditation',
    },
    subtitle: {
      hi: 'सत्यनाम सारशब्द के प्रकाश और अंतर्मुखी सुरति-ध्यान की साधना को समर्पित सतगुरु कबीर साहेब जी का दिव्य दर्शन वॉलपेपर।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰਸ਼ਬਦ ਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅੰਤਰਮੁਖੀ ਸੁਰਤਿ-ਧਿਆਨ ਦੀ ਸਾਧਨਾ ਨੂੰ ਸਮਰਪਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਦਰਸ਼ਨ ਵਾਲਪੇਪਰ।',
      en: 'A luminous meditation wallpaper of Satguru Kabir Saheb dedicated to inner Surat-Shabd awareness and the radiant truth of Satyanaam.',
    },
  },
  {
    id: 'satguru-ji-05',
    order: 5,
    imageUrl: '/images/Satguru_ji_05.webp',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ५ — पावन साधना कक्ष झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫ — ਪਾਵਨ ਸਾਧਨਾ ਕਕਸ਼ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 5 — Sacred Shrine Darshan',
    },
    subtitle: {
      hi: 'प्रातः-संध्या नितनेम, चौका आरती और शांत सत्यनाम ध्यान कक्ष के लिए सतगुरु कबीर साहेब जी की पावन भक्तिमयी झांकी।',
      pb: 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਨਿਤਨੇਮ, ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਸ਼ਾਂਤ ਸਤਯਨਾਮ ਧਿਆਨ ਕਕਸ਼ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਭਗਤੀਮਈ ਝਾਕੀ।',
      en: 'A devotional sanctuary wallpaper of Satguru Kabir Saheb ideal for daily Nitnem, Chouka Aarti, and peaceful Satyanaam contemplation.',
    },
  },
  {
    id: 'sahebji-20',
    order: 6,
    imageUrl: '/images/Sahebji_20.webp',
    tags: ['darshan', 'wallpaper', 'teerth', 'acharya-parampara'],
    title: {
      hi: 'सतगुरु कबीर साहेब एवं पावन आचार्य परंपरा दर्शन',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦਰਸ਼ਨ',
      en: 'Satguru Kabir Saheb & Sacred Acharya Parampara Darshan',
    },
    subtitle: {
      hi: 'सतगुरु कबीर साहेब, धनी धर्मदास साहेब एवं पावन वंश बयालीस आचार्य परंपरा की दिव्य आध्यात्मिक झांकी जो सत्यनाम मार्ग का मार्गदर्शन करती है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਵੰਸ਼ ਬਿਆਲੀਸ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦੀ ਦਿਵਯ ਝਾਕੀ ਜੋ ਸਤਯਨਾਮ ਮਾਰਗ ਦਾ ਮਾਰਗਦਰਸ਼ਨ ਕਰਦੀ ਹੈ।',
      en: 'A reverent spiritual portrayal honoring Satguru Kabir Saheb, Dhani Dharmadas Saheb, and the sacred Acharya lineage illuminating the path of Satyanaam.',
    },
  },
  {
    id: 'ulta-variksh',
    order: 7,
    imageUrl: '/images/Ulta_variksh.webp',
    tags: ['darshan', 'wallpaper', 'teerth', 'siddhant'],
    title: {
      hi: 'उल्टा वृक्ष — सतगुरु कबीर साहेब मूल सिद्धांत चित्रण',
      pb: 'ਉਲਟਾ ਰੁੱਖ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਮੂਲ ਸਿਧਾਂਤ ਚਿੱਤਰਣ',
      en: 'Ulta Variksh (Inverted Tree) — Fundamental Spiritual Diagram',
    },
    subtitle: {
      hi: 'अमरलोक के सत्यनाम रूपी परम मूल से उत्पन्न सृष्टि और सुरति-पंथ के गहन अध्यात्म को दर्शाने वाला पारंपरिक उल्टा वृक्ष तत्व-ज्ञान चित्र।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਸਤਯਨਾਮ ਰੂਪੀ ਪਰਮ ਮੂਲ ਤੋਂ ਉਤਪੰਨ ਸ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸੁਰਤਿ-ਮਾਰਗ ਦੇ ਗਹਿਰੇ ਅਧਿਆਤਮ ਨੂੰ ਦਰਸਾਉਂਦਾ ਪਰੰਪਰਾਗਤ ਉਲਟਾ ਰੁੱਖ ਤੱਤ-ਗਿਆਨ ਚਿੱਤਰ।',
      en: 'The traditional Kabir Panth metaphysical illustration of the Inverted Tree, depicting creation rooted above in Amarlok and the ascent of consciousness through Satyanaam.',
    },
  },
];

export { isValidVideoMediaUrl };

function normalizeTagsList(rawTags: unknown, extraHint = ''): string[] {
  const out = new Set<string>();
  if (Array.isArray(rawTags)) {
    rawTags.forEach((t) => {
      const clean = String(t || '').trim().toLowerCase();
      if (clean) out.add(clean);
    });
  } else if (typeof rawTags === 'string' && rawTags.trim()) {
    rawTags
      .split(/[,;\s]+/)
      .map((t) => t.replace(/^#/, '').trim().toLowerCase())
      .filter(Boolean)
      .forEach((t) => out.add(t));
  }
  const hint = extraHint.toLowerCase();
  if (
    hint.includes('wallpaper') ||
    hint.includes('वॉलपेपर') ||
    hint.includes('ਵਾਲਪੇਪਰ') ||
    hint.includes('बैकग्राउंड') ||
    hint.includes('ਬੈਕਗ੍ਰਾਉਂਡ') ||
    hint.includes('background')
  ) {
    out.add('wallpaper');
  }
  if (
    hint.includes('teerth') ||
    hint.includes('तीर्थ') ||
    hint.includes('ਤੀਰਥ') ||
    hint.includes('ज्ञान') ||
    hint.includes('ਗਿਆਨ') ||
    hint.includes('gyan')
  ) {
    out.add('teerth');
  }
  if (hint.includes('darshan') || hint.includes('दर्शन') || hint.includes('ਦਰਸ਼ਨ') || out.size === 0) {
    out.add('darshan');
  }
  return Array.from(out);
}

function enforceLocalizedSpelling(triple: { hi: string; pb: string; en: string }): {
  hi: string;
  pb: string;
  en: string;
} {
  return {
    hi: purifyCommentaryText(stripSmartPasteTags(triple.hi || ''), 'hi'),
    pb: purifyCommentaryText(stripSmartPasteTags(triple.pb || triple.hi || ''), 'pb'),
    en: purifyCommentaryText(stripSmartPasteTags(triple.en || triple.hi || ''), 'en'),
  };
}

function pickLocalizedTriple(
  rawObj: unknown,
  fallbackTriple: { hi: string; pb: string; en: string }
): { hi: string; pb: string; en: string } {
  if (!rawObj) return enforceLocalizedSpelling(fallbackTriple);
  if (typeof rawObj === 'string') {
    const clean = stripSmartPasteTags(rawObj).trim();
    if (!clean) return enforceLocalizedSpelling(fallbackTriple);
    return enforceLocalizedSpelling({
      hi: clean,
      pb: fallbackTriple.pb || clean,
      en: fallbackTriple.en || clean,
    });
  }
  if (typeof rawObj === 'object' && !Array.isArray(rawObj)) {
    const o = rawObj as Record<string, unknown>;
    const hi = stripSmartPasteTags(String(o.hi ?? '')).trim() || fallbackTriple.hi;
    const pb = stripSmartPasteTags(String(o.pb ?? o.pa ?? '')).trim() || fallbackTriple.pb || hi;
    const en = stripSmartPasteTags(String(o.en ?? '')).trim() || fallbackTriple.en || hi;
    return enforceLocalizedSpelling({ hi, pb, en });
  }
  return enforceLocalizedSpelling(fallbackTriple);
}

/**
 * Shared Image Pool for Slot #21 (Divya Darshan Gallery + migrated Teerth Wallpapers).
 * Deduplicates entries by normalized raw image URL / ID and merges tags so image entries never duplicate.
 */
export function getSharedImagePool(options: {
  cloudMedia?: SacredMediaItem[];
  localItems?: LocalGalleryEntryInput[];
}): SharedPoolImageItem[] {
  const { cloudMedia = [], localItems = [] } = options;
  const deleted21 = new Set(getSlotDeletedIds(21));
  const deleted60 = new Set(getSlotDeletedIds(60));
  const overrides21 = getSlotBuiltinOverrides(21);

  const mergedByKey = new Map<string, SharedPoolImageItem>();

  const isProtectedLogoOrSeal = (candidate: SharedPoolImageItem): boolean => {
    const id = (candidate.id || '').toLowerCase();
    const url = (candidate.imageUrl || '').toLowerCase();
    const tags = candidate.tags || [];
    if (
      /saheb[_-]?world[_-]?logo|saheb[_-]?world[_-]?icon|^seal[_-]?0?[123]|^sm_seal_|^sm_logo_main/.test(id) ||
      /saheb[_-]?world[_-]?logo|saheb[_-]?world[_-]?icon|\/seal[_-]?0?[123]\./.test(url) ||
      tags.includes('seal') ||
      tags.includes('emblem')
    ) {
      return true;
    }
    return false;
  };

  const upsertPoolItem = (candidate: SharedPoolImageItem) => {
    if (isProtectedLogoOrSeal(candidate)) return;
    const rawUrlKey = candidate.imageUrl ? mapCloudinaryToLocalAsset(candidate.imageUrl).toLowerCase() : '';
    const dedupeKey = rawUrlKey || `id::${candidate.id}`;
    const existing = mergedByKey.get(dedupeKey);
    if (!existing) {
      mergedByKey.set(dedupeKey, candidate);
      return;
    }

    const mergedTags = Array.from(new Set([...existing.tags, ...candidate.tags]));
    // Prefer Slot #21 primary records (e.g. 21_media_0_1) for title/subtitle, otherwise keep earlier source
    const preferCandidate =
      (candidate.source === 'slot21' && existing.source !== 'slot21') ||
      (candidate.source === 'cloud' && existing.source === 'builtin');

    mergedByKey.set(dedupeKey, {
      ...(preferCandidate ? candidate : existing),
      tags: mergedTags,
      order: Math.min(existing.order, candidate.order),
    });
  };

  // 1. Slot #21 unified items (includes 21_media_0_1, admin-injected Slot 21 images, & SVG builtins)
  const slot21StoreItems = getSlotItems(21);
  const seenSlot21Ids = new Set<string>();
  slot21StoreItems.forEach((it, idx) => {
    if (!it.id || deleted21.has(it.id)) return;
    if (it.mediaType && it.mediaType !== 'image') return;
    const rawCandidateFromItem =
      (typeof it.imageUrl === 'string' && it.imageUrl.trim()) ||
      (typeof it.raw?.imageUrl === 'string' && it.raw.imageUrl.trim()) ||
      (it.lines.hi.join(' ').match(/(offline-media:\/\/[^\s]+|data:image\/[^\s]+|https?:\/\/[^\s]+\.(?:png|jpe?g|webp|gif))/i)?.[1] || '');
    const isLegacySatguru1 =
      it.id === 'satguru-ji-01' ||
      /Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)|Satguru%20_?0?1/i.test(rawCandidateFromItem);
    const rawUrlCandidate = isLegacySatguru1 ? '/images/Charoyug_01.webp' : rawCandidateFromItem;
    const optimizedUrl = rawUrlCandidate ? mapCloudinaryToLocalAsset(rawUrlCandidate) : undefined;
    const svgType = (it.raw?.sacredSvgType as SharedPoolImageItem['sacredSvgType']) || undefined;
    if (!optimizedUrl && !svgType) return;

    const charoyugSeed = SACRED_WALLPAPER_POOL_SEED[0];
    const effectiveId = isLegacySatguru1 ? charoyugSeed.id : it.id;
    seenSlot21Ids.add(it.id);
    seenSlot21Ids.add(effectiveId);

    const title = isLegacySatguru1
      ? enforceLocalizedSpelling(charoyugSeed.title)
      : enforceLocalizedSpelling({
          hi: it.title.hi || '',
          pb: it.title.pb || it.title.hi || '',
          en: it.title.en || it.title.hi || '',
        });
    const subFallback = !optimizedUrl ? it.lines.hi?.[0] || '' : '';
    const subtitle = isLegacySatguru1
      ? enforceLocalizedSpelling(charoyugSeed.subtitle)
      : enforceLocalizedSpelling({
          hi: it.subtitle?.hi || it.bhavarth?.hi || subFallback,
          pb: it.subtitle?.pb || it.bhavarth?.pb || it.subtitle?.hi || it.bhavarth?.hi || subFallback,
          en: it.subtitle?.en || it.bhavarth?.en || it.subtitle?.hi || it.bhavarth?.hi || subFallback,
        });
    const tags = normalizeTagsList(
      it.tags || it.raw?.tags,
      `${title.hi} ${title.en} ${subtitle.hi} ${subtitle.en}`
    );

    upsertPoolItem({
      id: effectiveId,
      order: isLegacySatguru1 ? 0 : Number.isFinite(it.order) && it.order > 0 ? it.order : idx + 1,
      mediaType: 'image',
      imageUrl: optimizedUrl,
      sacredSvgType: optimizedUrl ? undefined : svgType,
      tags: tags.length > 0 ? tags : ['darshan'],
      title,
      subtitle,
      source: 'slot21',
      createdAt: Math.max(1, 10_000 - (it.order || idx + 1)),
    });
  });

  // Synchronous baseline for Slot #21 before async ensureSlotBuiltinsLoaded resolves
  BUILTIN_GALLERY_FRAMES.forEach((f, idx) => {
    if (deleted21.has(f.id) || seenSlot21Ids.has(f.id)) return;
    const ov = overrides21[f.id];
    const rawUrl = (ov && typeof ov.imageUrl === 'string' && ov.imageUrl.trim()) || f.imageUrl || '';
    const optimizedUrl = rawUrl ? mapCloudinaryToLocalAsset(rawUrl) : undefined;
    const title = ov ? pickLocalizedTriple(ov.title, f.title) : enforceLocalizedSpelling(f.title);
    const subtitle = ov
      ? pickLocalizedTriple(ov.subtitle || ov.bhavarth, f.subtitle)
      : enforceLocalizedSpelling(f.subtitle);
    const tags = normalizeTagsList(ov?.tags || f.tags, `${title.hi} ${title.en}`);
    upsertPoolItem({
      id: f.id,
      order: f.order || idx + 1,
      mediaType: 'image',
      imageUrl: optimizedUrl,
      sacredSvgType: optimizedUrl ? undefined : f.sacredSvgType,
      tags: tags.length > 0 ? tags : ['darshan'],
      title,
      subtitle,
      source: 'slot21',
      createdAt: Math.max(1, 10_000 - (f.order || idx + 1)),
    });
  });

  // 2. Local user device uploads (Slot #21)
  localItems.forEach((loc, idx) => {
    if (!loc.id || !loc.imageUrl) return;
    const optimizedUrl = mapCloudinaryToLocalAsset(loc.imageUrl);
    const title = enforceLocalizedSpelling({ hi: loc.title, pb: loc.title, en: loc.title });
    const sub = loc.subtitle || '';
    const subtitle = enforceLocalizedSpelling({ hi: sub, pb: sub, en: sub });
    const tags = normalizeTagsList(loc.tags, `${loc.title} ${sub}`);
    upsertPoolItem({
      id: loc.id,
      order: 100 + idx,
      mediaType: 'image',
      imageUrl: optimizedUrl,
      tags: tags.length > 0 ? tags : ['darshan'],
      title,
      subtitle,
      source: 'local',
      createdAt: loc.createdAt || Date.now(),
    });
  });

  // 3. Shared Cloud Media (`mediaType === 'image'`)
  cloudMedia
    .filter(
      (m) =>
        m.mediaType === 'image' &&
        Boolean(m.mediaUrl) &&
        !/Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)|Satguru%20_?0?1/i.test(m.mediaUrl)
    )
    .forEach((m) => {
      const optimizedUrl = mapCloudinaryToLocalAsset(m.mediaUrl);
      const title = enforceLocalizedSpelling({
        hi: m.title,
        pb: m.titlePb || m.title,
        en: m.titleEn || m.title,
      });
      const desc = m.description || '';
      const subtitle = enforceLocalizedSpelling({
        hi: desc,
        pb: m.descriptionPb || desc,
        en: m.descriptionEn || desc,
      });
      const tags = normalizeTagsList(m.tags, `${m.category || ''} ${m.title} ${desc}`);
      upsertPoolItem({
        id: m.id,
        order: 0,
        mediaType: 'image',
        imageUrl: optimizedUrl,
        tags: tags.length > 0 ? tags : ['darshan'],
        title,
        subtitle,
        source: 'cloud',
        createdAt: Date.parse(m.createdAt) || Date.now(),
      });
    });

  // 4. Slot #60 injected / backup wallpaper items & permanent wallpaper seed (tagged 'wallpaper', 'teerth')
  const slot60Items = getSlotItems(60);
  const seenSlot60Ids = new Set<string>();
  slot60Items.forEach((it, idx) => {
    if (!it.id || deleted60.has(it.id)) return;
    const rawFromItem =
      (typeof it.imageUrl === 'string' && it.imageUrl.trim()) ||
      (typeof it.raw?.imageUrl === 'string' && it.raw.imageUrl.trim()) ||
      '';
    if (!rawFromItem || /^data:/i.test(rawFromItem) || rawFromItem.startsWith('/assets/')) return;
    const isLegacySatguru1 =
      it.id === 'satguru-ji-01' ||
      /Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)|Satguru%20_?0?1/i.test(rawFromItem);
    const charoyugSeed = SACRED_WALLPAPER_POOL_SEED[0];
    const effectiveId = isLegacySatguru1 ? charoyugSeed.id : it.id;
    const rawUrlCandidate = isLegacySatguru1
      ? '/images/Charoyug_01.webp'
      : rawFromItem;
    const optimizedUrl = mapCloudinaryToLocalAsset(rawUrlCandidate);
    seenSlot60Ids.add(it.id);
    seenSlot60Ids.add(effectiveId);

    const title = isLegacySatguru1
      ? enforceLocalizedSpelling(charoyugSeed.title)
      : enforceLocalizedSpelling({
          hi: it.title.hi || '',
          pb: it.title.pb || it.title.hi || '',
          en: it.title.en || it.title.hi || '',
        });
    const subtitle = isLegacySatguru1
      ? enforceLocalizedSpelling(charoyugSeed.subtitle)
      : enforceLocalizedSpelling({
          hi: it.subtitle?.hi || it.bhavarth?.hi || '',
          pb: it.subtitle?.pb || it.bhavarth?.pb || it.subtitle?.hi || '',
          en: it.subtitle?.en || it.bhavarth?.en || it.subtitle?.hi || '',
        });
    const tags = Array.from(
      new Set([
        ...normalizeTagsList(it.tags || it.raw?.tags, `${title.hi} ${title.en} ${subtitle.hi}`),
        'wallpaper',
        'teerth',
      ])
    );

    upsertPoolItem({
      id: effectiveId,
      order: isLegacySatguru1 ? 0 : Number.isFinite(it.order) && it.order > 0 ? it.order : idx + 1,
      mediaType: 'image',
      imageUrl: optimizedUrl,
      tags,
      title,
      subtitle,
      source: 'slot60',
      createdAt: Math.max(1, 5_000 - (it.order || idx + 1)),
    });
  });

  SACRED_WALLPAPER_POOL_SEED.forEach((seed) => {
    if (deleted60.has(seed.id) || seenSlot60Ids.has(seed.id)) return;
    upsertPoolItem({
      id: seed.id,
      order: seed.order,
      mediaType: 'image',
      imageUrl: mapCloudinaryToLocalAsset(seed.imageUrl),
      tags: seed.tags,
      title: enforceLocalizedSpelling(seed.title),
      subtitle: enforceLocalizedSpelling(seed.subtitle),
      source: 'slot60',
      createdAt: Math.max(1, 5_000 - seed.order),
    });
  });

  return Array.from(mergedByKey.values()).sort((a, b) => {
    // Images first sorted by ascending order, then SVG emblems
    const aHasImg = Boolean(a.imageUrl);
    const bHasImg = Boolean(b.imageUrl);
    if (aHasImg !== bHasImg) return aHasImg ? -1 : 1;
    if (a.order !== b.order) return a.order - b.order;
    return b.createdAt - a.createdAt;
  });
}

/**
 * Slot #60 strictly reads from the shared image pool filtered by `wallpaper` or `teerth` tag
 * without duplicating image entries.
 */
export function getSlot60WallpapersFromPool(cloudMedia: SacredMediaItem[] = []): SharedPoolImageItem[] {
  return getSharedImagePool({ cloudMedia }).filter(
    (item) =>
      Boolean(item.imageUrl) &&
      item.tags.some((t) => t === 'wallpaper' || t === 'teerth')
  );
}

/**
 * Checks whether a pool image strictly depicts Satguru Kabir Saheb Ji
 * for Slot #21 (Divya Darshan Gallery). Excludes Ulta Variksh, diagrams,
 * SVG emblems, app logo, sacred seals, and style/theme/misc/nature/teerth-site wallpapers.
 */
export function isSatguruKabirSahebSlot21Image(item: SharedPoolImageItem): boolean {
  if (!item.imageUrl || item.sacredSvgType) return false;

  const id = (item.id || '').toLowerCase();
  const url = (item.imageUrl || '').toLowerCase();
  const tags = (item.tags || []).map((t) => t.toLowerCase());
  const titleBlob = `${item.title?.hi || ''} ${item.title?.pb || ''} ${item.title?.en || ''}`.toLowerCase();

  // Never allow app logo or sacred seals
  if (
    /saheb[_-]?world[_-]?logo|saheb[_-]?world[_-]?icon|^seal[_-]?0?[123]|^sm_seal_|^sm_logo_main/.test(id) ||
    /saheb[_-]?world[_-]?logo|saheb[_-]?world[_-]?icon|\/seal[_-]?0?[123]\./.test(url) ||
    tags.includes('seal') ||
    tags.includes('emblem') ||
    tags.includes('logo')
  ) {
    return false;
  }

  // Explicitly exclude Ulta Variksh, diagrams, and non-Satguru wallpaper categories
  const excludedPattern =
    /ulta[_-]?variksh|inverted[_-]?tree|siddhant|diagram|style|theme|misc|miscellaneous|nature|abstract|background|maghar|smadhi|samadhi|temple|mandir|ashram|flower|rose|lotus|petal|candle|diya|sky|ocean|mountain|forest|gradient|texture/;
  if (
    excludedPattern.test(id) ||
    excludedPattern.test(url) ||
    tags.some((t) =>
      [
        'siddhant',
        'diagram',
        'style',
        'styles',
        'theme',
        'themes',
        'style-theme',
        'misc',
        'miscellaneous',
        'nature',
        'abstract',
        'maghar',
        'smadhi',
        'samadhi',
        'flower',
        'lotus',
        'temple',
      ].includes(t)
    )
  ) {
    return false;
  }

  // Keep only Satguru Kabir Saheb / Saheb Ji / Charo Yug images (or explicit slot21 items that passed exclusions)
  const satguruPattern =
    /satguru|sahebji|saheb[_-]?ji|charo[_-]?yug|kabir|swaroop|parampara|acharya|amritvani/;
  return (
    item.source === 'slot21' ||
    satguruPattern.test(id) ||
    satguruPattern.test(url) ||
    satguruPattern.test(titleBlob) ||
    tags.includes('charo-yug') ||
    tags.includes('acharya-parampara')
  );
}

/**
 * Slot #21 strictly returns Satguru Kabir Saheb Ji darshan images only.
 */
export function getSlot21SatguruDarshanImages(options: {
  cloudMedia?: SacredMediaItem[];
  localItems?: LocalGalleryEntryInput[];
}): SharedPoolImageItem[] {
  return getSharedImagePool(options).filter(isSatguruKabirSahebSlot21Image);
}

