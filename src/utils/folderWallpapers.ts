import { Language } from '../types';

export type SacredFolderCategory =
  | 'anami_brahmand'
  | 'satguru'
  | 'styles'
  | 'nature'
  | 'mandala'
  | 'geometric'
  | 'garden'
  | 'lok';

export interface FolderWallpaperItem {
  id: string;
  category: SacredFolderCategory;
  title: string;
  imgSrc: string;
  protectSwaroop: boolean;
}

export const EIGHT_SACRED_CATEGORIES: {
  id: SacredFolderCategory;
  folder: string;
  icon: string;
  title: Record<Language, string>;
}[] = [
  {
    id: 'anami_brahmand',
    folder: 'anami-brahmand',
    icon: '🌌',
    title: {
      hi: 'अनामी, सत्यनाम एवं ब्रह्मांड',
      pb: 'ਅਨਾਮੀ, ਸਤਯਨਾਮ ਅਤੇ ਬ੍ਰਹਿਮੰਡ',
      en: 'Anami, Satyanaam & Cosmos',
    },
  },
  {
    id: 'satguru',
    folder: 'satguru',
    icon: '✦',
    title: {
      hi: 'सतगुरु कबीर साहेब दर्शन',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਰਸ਼ਨ',
      en: 'Satguru Kabir Saheb Darshan',
    },
  },
  {
    id: 'styles',
    folder: 'styles',
    icon: '🎨',
    title: {
      hi: 'स्टाइल्स एवं थीम्स',
      pb: 'ਸਟਾਈਲਜ਼ ਅਤੇ ਥੀਮਜ਼',
      en: 'Styles & Themes',
    },
  },
  {
    id: 'nature',
    folder: 'nature',
    icon: '🌿',
    title: {
      hi: 'प्रकृति दृश्य',
      pb: 'ਕੁਦਰਤ ਦ੍ਰਿਸ਼',
      en: 'Nature Scenes',
    },
  },
  {
    id: 'mandala',
    folder: 'mandala',
    icon: '💠',
    title: {
      hi: 'मंडल एवं पावन आकार',
      pb: 'ਮੰਡਲ ਅਤੇ ਪਾਵਨ ਆਕਾਰ',
      en: 'Mandala & Sacred Shapes',
    },
  },
  {
    id: 'geometric',
    folder: 'geometric',
    icon: '✨',
    title: {
      hi: 'दिव्य ज्यामितीय पैटर्न',
      pb: 'ਦਿਵਯ ਜਿਆਮਿਤੀ ਪੈਟਰਨ',
      en: 'Sacred Geometric Patterns',
    },
  },
  {
    id: 'garden',
    folder: 'garden',
    icon: '✦',
    title: {
      hi: 'पुष्प उपवन एवं उद्यान',
      pb: 'ਫੁੱਲ ਬਗ਼ੀਚਾ ਅਤੇ ਉਦਿਆਨ',
      en: 'Sacred Gardens',
    },
  },
  {
    id: 'lok',
    folder: 'lok',
    icon: '🏛️',
    title: {
      hi: 'दिव्य लोक एवं सतलोक',
      pb: 'ਦਿਵਯ ਲੋਕ ਅਤੇ ਸਤਲੋਕ',
      en: 'Divine Loks & Satlok',
    },
  },
];

// Alias for backwards compatibility
export const SEVEN_SACRED_CATEGORIES = EIGHT_SACRED_CATEGORIES;

const rawGlob = import.meta.glob('/public/images/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function getDiscoveredFolderWallpapers(): FolderWallpaperItem[] {
  const items: FolderWallpaperItem[] = [];

  Object.keys(rawGlob)
    .sort(collator.compare)
    .forEach((fullPath) => {
      if (fullPath.includes('charo_yug_sahebji.webp')) return;

      const matchedCat = EIGHT_SACRED_CATEGORIES.find((cat) =>
        fullPath.includes(`/public/images/${cat.folder}/`)
      );
      if (!matchedCat) return;

      const fileName = fullPath.split('/').pop() || '';
      const cleanTitle = fileName
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim();

      items.push({
        id: `${matchedCat.id}_${fileName}`,
        category: matchedCat.id,
        title: cleanTitle,
        imgSrc: fullPath.replace(/^\/public/, ''),
        protectSwaroop:
          matchedCat.id === 'satguru' ||
          matchedCat.id === 'anami_brahmand' ||
          matchedCat.id === 'lok',
      });
    });

  return items;
}
