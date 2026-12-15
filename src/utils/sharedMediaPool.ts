import { SacredMediaItem } from '../services/sacredMediaService';
import { BUILTIN_GALLERY_FRAMES } from '../data/specialSlotBuiltins';
import { getRawCloudinaryUrl, optimizeCloudinaryImageUrl } from './cloudinaryOptimizer';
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
    imageUrl: optimizeCloudinaryImageUrl(
      'https://res.cloudinary.com/h2q54ogt/image/upload/v1797260108/Charoyug_01.jpg'
    ),
    tags: ['darshan', 'wallpaper', 'teerth', 'charo-yug'],
    title: {
      hi: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
      en: 'Divine Manifestation of Satguru Kabir Saheb Across Four Ages',
    },
    subtitle: {
      hi: 'सतयुग में सत्यसुकृत, त्रेता में मुनिन्द्र, द्वापर में करुणामय और कलियुग में कबीर साहेब — चारों युगों में सत्यनाम की अखंड अमर ज्योति।',
      pb: 'ਸਤਿਯੁਗ ਵਿੱਚ ਸਤਸੁਕ੍ਰਿਤ, ਤ੍ਰੇਤਾ ਵਿੱਚ ਮੁਨਿੰਦਰ, ਦੁਆਪਰ ਵਿੱਚ ਕਰੁਣਾਮਯ ਤੇ ਕਲਜੁਗ ਵਿੱਚ ਕਬੀਰ ਸਾਹੇਬ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਅਮਰ ਜੋਤੀ।',
      en: 'Satsukrit in Sat Yuga, Munindra in Treta, Karunamaya in Dvapara, and Kabir Saheb in Kali Yuga — The Eternal Flame of Satyanaam.',
    },
  },
  {
    id: 'satguru-ji-02',
    order: 1,
    imageUrl: optimizeCloudinaryImageUrl(
      'https://res.cloudinary.com/h2q54ogt/image/upload/v1796797457/Satguru_ji_02.jpg'
    ),
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन २',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨',
      en: 'Satguru Kabir Saheb Sacred Darshan 2',
    },
    subtitle: {
      hi: 'दिव्य भक्ति एवं करुणा सागर पावन दर्शन',
      pb: 'ਦਿਵਯ ਭਗਤੀ ਤੇ ਕਰੁਣਾ ਸਾਗਰ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: 'Divine Grace & Serene Devotion Wallpaper',
    },
  },
  {
    id: 'satguru-ji-03',
    order: 3,
    imageUrl: optimizeCloudinaryImageUrl(
      'https://res.cloudinary.com/h2q54ogt/image/upload/v1796797451/Satguru_ji_03.jpg'
    ),
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ३',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩',
      en: 'Satguru Kabir Saheb Sacred Darshan 3',
    },
    subtitle: {
      hi: 'परम पावन सतगुरु देव दिव्य स्वरूप झांकी',
      pb: 'ਪਰਮ ਪਾਵਨ ਸਤਗੁਰੂ ਦੇਵ ਦਿਵਯ ਸਰੂਪ ਝਾਕੀ',
      en: 'Pawan Swaroop & Sacred Serenity Wallpaper',
    },
  },
  {
    id: 'satguru-ji-04',
    order: 4,
    imageUrl: optimizeCloudinaryImageUrl(
      'https://res.cloudinary.com/h2q54ogt/image/upload/v1796797501/Satguruji_04.jpg'
    ),
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ४',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪',
      en: 'Satguru Kabir Saheb Sacred Darshan 4',
    },
    subtitle: {
      hi: 'अनंत ज्ञान प्रकाश व सत्यनाम ध्यान वॉलपेपर',
      pb: 'ਅਨੰਤ ਗਿਆਨ ਪ੍ਰਕਾਸ਼ ਤੇ ਸਤਯਨਾਮ ਧਿਆਨ ਵਾਲਪੇਪਰ',
      en: 'Eternal Wisdom & Satyanaam Meditation Wallpaper',
    },
  },
  {
    id: 'satguru-ji-05',
    order: 5,
    imageUrl: optimizeCloudinaryImageUrl(
      'https://res.cloudinary.com/h2q54ogt/image/upload/v1796797466/Satguru_ji_05.jpg'
    ),
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ५',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫',
      en: 'Satguru Kabir Saheb Sacred Darshan 5',
    },
    subtitle: {
      hi: 'साधना कक्ष व मोबाइल होम-स्क्रीन पावन झांकी',
      pb: 'ਸਾਧਨਾ ਕਕਸ਼ ਤੇ ਮੋਬਾਈਲ ਹੋਮ-ਸਕ੍ਰੀਨ ਪਾਵਨ ਝਾਕੀ',
      en: 'HD Sacred Shrine & Home Screen Wallpaper',
    },
  },
];

export function isCloudinaryMp4VideoUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(trimmed)) return false;
  return /\.mp4(?:$|[?#])/i.test(trimmed);
}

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

  const upsertPoolItem = (candidate: SharedPoolImageItem) => {
    const rawUrlKey = candidate.imageUrl ? getRawCloudinaryUrl(candidate.imageUrl) : '';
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
      (it.lines.hi.join(' ').match(/(data:image\/[^\s]+|https?:\/\/[^\s]+\.(?:png|jpe?g|webp|gif))/i)?.[1] || '');
    const isLegacySatguru1 =
      it.id === 'satguru-ji-01' ||
      /Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)|Satguru%20_?0?1/i.test(rawCandidateFromItem);
    const isCharoYug =
      isLegacySatguru1 ||
      it.id === '21_media_0_1' ||
      /Sahebji_20/i.test(rawCandidateFromItem) ||
      (it.title?.hi && it.title.hi.includes('चारों युगों'));
    const rawUrlCandidate = isCharoYug
      ? 'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1797260108/Charoyug_01.jpg'
      : rawCandidateFromItem;
    const optimizedUrl = rawUrlCandidate ? optimizeCloudinaryImageUrl(rawUrlCandidate) : undefined;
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
    const isCharoYug = f.id === '21_media_0_1' || (f.title?.hi && f.title.hi.includes('चारों युगों'));
    const ov = overrides21[f.id];
    const rawUrl = isCharoYug
      ? 'https://res.cloudinary.com/h2q54ogt/image/upload/v1797260108/Charoyug_01.jpg'
      : (ov && typeof ov.imageUrl === 'string' && ov.imageUrl.trim()) || f.imageUrl || '';
    const optimizedUrl = rawUrl ? optimizeCloudinaryImageUrl(rawUrl) : undefined;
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
    const optimizedUrl = optimizeCloudinaryImageUrl(loc.imageUrl);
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
      const optimizedUrl = optimizeCloudinaryImageUrl(m.mediaUrl);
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
      /Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)|Satguru%20_?0?1|Sahebji_20/i.test(rawFromItem);
    const charoyugSeed = SACRED_WALLPAPER_POOL_SEED[0];
    const effectiveId = isLegacySatguru1 ? charoyugSeed.id : it.id;
    const rawUrlCandidate = isLegacySatguru1
      ? 'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1797260108/Charoyug_01.jpg'
      : rawFromItem;
    const optimizedUrl = optimizeCloudinaryImageUrl(rawUrlCandidate);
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
      imageUrl: optimizeCloudinaryImageUrl(seed.imageUrl),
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
