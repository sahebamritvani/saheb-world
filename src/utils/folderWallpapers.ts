import { publicImagePaths } from 'virtual:public-images-list';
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
  localizedTitles: Record<Language, string>;
  imgSrc: string;
  protectSwaroop: boolean;
  hasBakedMantra: boolean;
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

// Paths come from virtual:public-images-list so /public/images files are never duplicated into dist/assets.

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const toDevanagariDigits = (val: string): string =>
  val.replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)] || d);

const toGurmukhiDigits = (val: string): string =>
  val.replace(/\d/g, (d) => '੦੧੨੩੪੫੬੭੮੯'[Number(d)] || d);

const BAKED_MANTRA_RE =
  /charoyug|charo_yug|sahebji|satguru|maghar|magarh|nishan_saheb|dharamdas|jagannath|brahmand|gyan_prakash|anami_lok|satyalok|satyanaam|app_logo/i;

function buildLocalizedTitles(
  fileName: string,
  category: SacredFolderCategory
): Record<Language, string> {
  const base = fileName.replace(/\.[^/.]+$/, '');
  const lower = base.toLowerCase();
  const numMatch = base.match(/(\d+)\s*$/);
  const numEn = numMatch ? String(parseInt(numMatch[1], 10)) : '';
  const numHi = numEn ? ` ${toDevanagariDigits(numEn)}` : '';
  const numPb = numEn ? ` ${toGurmukhiDigits(numEn)}` : '';
  const numSuffixEn = numEn ? ` ${numEn.padStart(2, '0')}` : '';

  // Anami & Brahmand
  if (lower.includes('brahmand_darshan')) {
    return {
      hi: `ब्रह्मांड दर्शन${numHi}`,
      pb: `ਬ੍ਰਹਿਮੰਡ ਦਰਸ਼ਨ${numPb}`,
      en: `Brahmand Darshan${numSuffixEn}`,
    };
  }
  if (lower.includes('gyan_prakash')) {
    return {
      hi: 'ज्ञान प्रकाश एवं सत्यनाम ध्यान',
      pb: 'ਗਿਆਨ ਪ੍ਰਕਾਸ਼ ਤੇ ਸਤਯਨਾਮ ਧਿਆਨ',
      en: 'Gyan Prakash & Satyanaam Dhyan',
    };
  }

  // Satguru & Sacred Sthals
  if (lower.includes('charoyug')) {
    return {
      hi: `चारों युग साहेब दर्शन${numHi}`,
      pb: `ਚਾਰੋਂ ਯੁਗ ਸਾਹੇਬ ਦਰਸ਼ਨ${numPb}`,
      en: `Charo Yug Saheb${numSuffixEn}`,
    };
  }
  if (lower.includes('dharamdas')) {
    return {
      hi: 'धर्मदास एवं आमीन माता समाधि',
      pb: 'ਧਰਮਦਾਸ ਤੇ ਆਮੀਨ ਮਾਤਾ ਸਮਾਧੀ',
      en: 'Dharamdas & Aamin Mata Samadhi',
    };
  }
  if (lower.includes('jagannath')) {
    return {
      hi: `जगन्नाथ पुरी कबीर मठ${numHi}`,
      pb: `ਜਗਨਨਾਥ ਪੁਰੀ ਕਬੀਰ ਮਠ${numPb}`,
      en: `Jagannath Puri Math${numSuffixEn}`,
    };
  }
  if (lower.includes('maghar') || lower.includes('magarh')) {
    if (lower.includes('mandir')) {
      return {
        hi: 'मगहर समाधि मंदिर',
        pb: 'ਮਗਹਰ ਸਮਾਧੀ ਮੰਦਿਰ',
        en: 'Maghar Samadhi Mandir',
      };
    }
    if (lower.includes('masjid')) {
      return {
        hi: 'मगहर समाधि मजार',
        pb: 'ਮਗਹਰ ਸਮਾਧੀ ਮਜ਼ਾਰ',
        en: 'Maghar Samadhi Shrine',
      };
    }
    return {
      hi: `मगहर पावन समाधि स्थल${numHi}`,
      pb: `ਮਗਹਰ ਪਾਵਨ ਸਮਾਧੀ ਅਸਥਾਨ${numPb}`,
      en: `Maghar Samadhi Sthal${numSuffixEn}`,
    };
  }
  if (lower.includes('nishan_saheb')) {
    return {
      hi: `पावन निशान साहेब${numHi}`,
      pb: `ਪਾਵਨ ਨਿਸ਼ਾਨ ਸਾਹੇਬ${numPb}`,
      en: `Sacred Nishan Saheb${numSuffixEn}`,
    };
  }
  if (lower.includes('chura_math') || lower.includes('chaura')) {
    return {
      hi: 'कबीर चौरा मठ, काशी',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮਠ, ਕਾਸ਼ੀ',
      en: 'Kabir Chaura Math, Kashi',
    };
  }
  if (lower.includes('ashram')) {
    return {
      hi: `सतगुरु कबीर आश्रम${numHi}`,
      pb: `ਸਤਗੁਰੂ ਕਬੀਰ ਆਸ਼ਰਮ${numPb}`,
      en: `Satguru Kabir Ashram${numSuffixEn}`,
    };
  }
  if (lower.startsWith('satguru_kabir_sahebji')) {
    return {
      hi: `सतगुरु कबीर साहेबजी${numHi}`,
      pb: `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬਜੀ${numPb}`,
      en: `Satguru Kabir Sahebji${numSuffixEn}`,
    };
  }
  if (lower.startsWith('satguru')) {
    return {
      hi: `सतगुरु कबीर साहेब${numHi}`,
      pb: `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ${numPb}`,
      en: `Satguru Kabir Saheb${numSuffixEn}`,
    };
  }
  if (lower.startsWith('sahebji')) {
    return {
      hi: `साहेबजी पावन स्वरूप${numHi}`,
      pb: `ਸਾਹੇਬਜੀ ਪਾਵਨ ਸਰੂਪ${numPb}`,
      en: `Sahebji Swaroop${numSuffixEn}`,
    };
  }

  // Styles & Themes
  if (lower.includes('carved_wood')) {
    return { hi: 'नक्काशीदार स्वर्ण काष्ठ', pb: 'ਨੱਕਾਸ਼ੀਦਾਰ ਸੁਨਹਿਰੀ ਲੱਕੜ', en: '3D Carved Wood' };
  }
  if (lower.includes('golden_lotus_art')) {
    return { hi: 'स्वर्ण कमल शिल्प', pb: 'ਸੁਨਹਿਰੀ ਕਮਲ ਸ਼ਿਲਪ', en: 'Golden Lotus Relief' };
  }
  if (lower.includes('gold_relief')) {
    return { hi: `स्वर्ण उभार कला${numHi}`, pb: `ਸੁਨਹਿਰੀ ਉਭਾਰ ਕਲਾ${numPb}`, en: `Gold Relief${numSuffixEn}` };
  }
  if (lower.includes('sculpted_rose_art')) {
    return { hi: 'पावन पुष्प शिल्प', pb: 'ਪਾਵਨ ਪੁਸ਼ਪ ਸ਼ਿਲਪ', en: 'Sacred Floral Relief' };
  }
  if (lower.includes('peacock_feather')) {
    return { hi: 'रजत व मयूरपंख बॉर्डर', pb: 'ਚਾਂਦੀ ਤੇ ਮੋਰ-ਪੰਖ ਬਾਰਡਰ', en: 'Silver & Peacock Border' };
  }
  if (lower.includes('silver_&_rose')) {
    return { hi: 'रजत पुष्प बॉर्डर', pb: 'ਚਾਂਦੀ ਪੁਸ਼ਪ ਬਾਰਡਰ', en: 'Silver Floral Border' };
  }
  if (lower.includes('emerald_green_velvet')) {
    return { hi: 'मरकत मखमल व स्वर्ण मेहराब', pb: 'ਪੰਨਾ ਮਖਮਲ ਤੇ ਸੁਨਹਿਰੀ ਮਹਿਰਾਬ', en: 'Emerald Velvet & Gold Arch' };
  }
  if (lower.includes('golden_sunrise_&_riverbank')) {
    return { hi: `स्वर्णिम प्रभात व सरिता${numHi}`, pb: `ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ ਤੇ ਨਦੀ${numPb}`, en: `Golden Sunrise Riverbank${numSuffixEn}` };
  }
  if (lower.includes('mansarovar')) {
    return { hi: 'मानसरोवर एवं श्वेत हंस', pb: 'ਮਾਨਸਰੋਵਰ ਤੇ ਸ਼ਵੇਤ ਹੰਸ', en: 'Mansarovar & White Swan' };
  }
  if (lower.includes('midnight_royal_blue')) {
    return { hi: 'शाही नील एवं स्वर्ण', pb: 'ਸ਼ਾਹੀ ਨੀਲਾ ਤੇ ਸੁਨਹਿਰੀ', en: 'Midnight Royal Blue & Gold' };
  }
  if (lower.includes('midnight_royal_velvet')) {
    return { hi: 'शाही मखमल व स्वर्ण फ्रेम', pb: 'ਸ਼ਾਹੀ ਮਖਮਲ ਤੇ ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ', en: 'Midnight Velvet & Gold' };
  }
  if (lower.includes('minimalist_silk')) {
    return { hi: 'रेशम एवं स्वर्ण आभा', pb: 'ਰੇਸ਼ਮ ਤੇ ਸੁਨਹਿਰੀ ਆਭਾ', en: 'Silk & Gold' };
  }
  if (lower.includes('crimson_velvet')) {
    return { hi: 'शाही महरून व स्वर्ण बॉर्डर', pb: 'ਸ਼ਾਹੀ ਲਾਲ ਤੇ ਸੁਨਹਿਰੀ ਬਾਰਡਰ', en: 'Royal Crimson & Gold' };
  }
  if (lower.includes('royal_heritage_arch')) {
    return { hi: 'शाही विरासत मेहराब', pb: 'ਸ਼ਾਹੀ ਵਿਰਾਸਤ ਮਹਿਰਾਬ', en: 'Royal Heritage Arch' };
  }
  if (lower.includes('sacred_golden_mandala')) {
    return { hi: 'पावन स्वर्ण मंडल', pb: 'ਪਾਵਨ ਸੁਨਹਿਰੀ ਮੰਡਲ', en: 'Sacred Golden Mandala' };
  }
  if (lower.includes('saffron_sunset')) {
    return { hi: 'केसरिया संध्या व मेहराब', pb: 'ਕੇਸਰੀ ਸੰਧਿਆ ਤੇ ਮਹਿਰਾਬ', en: 'Saffron Sunset Arch' };
  }
  if (lower.includes('app_logo')) {
    return { hi: 'शांत आकाश व साहेब प्रतीक', pb: 'ਸ਼ਾਂਤ ਆਕਾਸ਼ ਤੇ ਸਾਹੇਬ ਪ੍ਰਤੀਕ', en: 'Serene Sky & Emblem' };
  }
  if (lower.includes('serene_sky')) {
    return { hi: 'शांत आकाश व श्वेत कमल', pb: 'ਸ਼ਾਂਤ ਆਕਾਸ਼ ਤੇ ਸ਼ਵੇਤ ਕਮਲ', en: 'Serene Sky & Lotus' };
  }
  if (lower.includes('soft_lavender')) {
    return { hi: 'कोमल लैवेंडर आभा', pb: 'ਕੋਮਲ ਲਵੈਂਡਰ ਆਭਾ', en: 'Soft Lavender & Peach' };
  }
  if (lower.includes('soft_mint')) {
    return { hi: 'शांत हरित आभा', pb: 'ਸ਼ਾਂਤ ਹਰਿਆਲੀ ਆਭਾ', en: 'Soft Mint & Sage' };
  }
  if (lower.includes('soft_pink')) {
    return { hi: 'कोमल पाटल व स्वर्ण', pb: 'ਕੋਮਲ ਗੁਲਾਬੀ ਤੇ ਸੁਨਹਿਰੀ', en: 'Soft Floral & Gold' };
  }
  if (lower.includes('vintage_parchment')) {
    return { hi: 'प्राचीन चंदन-पत्र', pb: 'ਪੁਰਾਤਨ ਚੰਦਨ-ਪੱਤਰ', en: 'Vintage Parchment Scroll' };
  }
  if (lower.includes('white_marble_&_gold')) {
    return { hi: 'श्वेत संगमरमर व स्वर्ण मेहराब', pb: 'ਸ਼ਵੇਤ ਸੰਗਮਰਮਰ ਤੇ ਸੁਨਹਿਰੀ ਮਹਿਰਾਬ', en: 'White Marble & Gold Arch' };
  }
  if (lower.includes('white_marble_inlay')) {
    return { hi: 'श्वेत संगमरमर जड़ाऊ कला', pb: 'ਸ਼ਵੇਤ ਸੰਗਮਰਮਰ ਜੜਾਊ ਕਲਾ', en: 'White Marble Inlay' };
  }

  // Nature & Gardens
  if (lower.includes('hans_aur_mansarovar')) {
    return { hi: `हंस एवं मानसरोवर${numHi}`, pb: `ਹੰਸ ਤੇ ਮਾਨਸਰੋਵਰ${numPb}`, en: `Hans & Mansarovar${numSuffixEn}` };
  }
  if (lower.includes('ulta_variksh')) {
    return { hi: 'उल्टा तरुवर दर्शन', pb: 'ਉਲਟਾ ਬ੍ਰਿਛ ਦਰਸ਼ਨ', en: 'Ulta Taruvar Darshan' };
  }
  if (lower.includes('vat_variksh')) {
    return { hi: `पावन वट वृक्ष${numHi}`, pb: `ਪਾਵਨ ਵਟ ਬ੍ਰਿਛ${numPb}`, en: `Vat Vriksh${numSuffixEn}` };
  }
  if (lower.includes('white_') && lower.includes('lotus') || lower.includes('divine_lotus')) {
    return { hi: `पावन श्वेत कमल${numHi}`, pb: `ਪਾਵਨ ਸ਼ਵੇਤ ਕਮਲ${numPb}`, en: `Divine White Lotus${numSuffixEn}` };
  }
  if (lower.includes('sunrise')) {
    return { hi: `दिव्य प्रभात सूर्योदय${numHi}`, pb: `ਦਿਵਯ ਪ੍ਰਭਾਤ ਸੂਰਜ-ਉਦੇ${numPb}`, en: `Divine Sunrise${numSuffixEn}` };
  }
  if (lower.includes('waterfall')) {
    return { hi: `निर्मल जलप्रपात${numHi}`, pb: `ਨਿਰਮਲ ਝਰਨਾ${numPb}`, en: `Sacred Waterfall${numSuffixEn}` };
  }
  if (lower.includes('river_twilight')) {
    return { hi: 'पावन सरिता गोधूलि बेला', pb: 'ਪਾਵਨ ਨਦੀ ਸੰਧਿਆ ਵੇਲਾ', en: 'Sacred River Twilight' };
  }
  if (lower.includes('mountain')) {
    return { hi: `पावन पर्वत शिखर${numHi}`, pb: `ਪਾਵਨ ਪਰਬਤ ਸ਼ਿਖਰ${numPb}`, en: `Mountain Serenity${numSuffixEn}` };
  }
  if (lower.includes('rose_garland')) {
    return { hi: `पावन पुष्प माला${numHi}`, pb: `ਪਾਵਨ ਪੁਸ਼ਪ ਮਾਲਾ${numPb}`, en: `Sacred Floral Garland${numSuffixEn}` };
  }
  if (lower.includes('rose_and_white_flowers')) {
    return { hi: `श्वेत एवं पुष्प वाटिका${numHi}`, pb: `ਸ਼ਵੇਤ ਤੇ ਪੁਸ਼ਪ ਵਾਟਿਕਾ${numPb}`, en: `White Floral Sanctuary${numSuffixEn}` };
  }
  if (lower.includes('rose_flower_garden')) {
    return { hi: `पुष्प उद्यान वाटिका${numHi}`, pb: `ਪੁਸ਼ਪ ਉਦਿਆਨ ਵਾਟਿਕਾ${numPb}`, en: `Sacred Floral Garden${numSuffixEn}` };
  }
  if (lower.includes('nature') || lower.includes('scenic') || lower.includes('beautiful')) {
    return { hi: `शांत प्रकृति दृश्य${numHi}`, pb: `ਸ਼ਾਂਤ ਕੁਦਰਤ ਦ੍ਰਿਸ਼${numPb}`, en: `Serene Nature Scene${numSuffixEn}` };
  }

  // Mandala & Geometric
  if (category === 'mandala' || lower.includes('mandal')) {
    return { hi: `पावन अष्टकमल मंडल${numHi}`, pb: `ਪਾਵਨ ਅਸ਼ਟਕਮਲ ਮੰਡਲ${numPb}`, en: `Sacred Mandala${numSuffixEn}` };
  }
  if (category === 'geometric' || lower.includes('geometric')) {
    return { hi: `दिव्य ज्यामितीय आकृति${numHi}`, pb: `ਦਿਵਯ ਜਿਆਮਿਤੀ ਪੈਟਰਨ${numPb}`, en: `Geometric Pattern${numSuffixEn}` };
  }

  // Lok
  if (lower.includes('anami_lok')) {
    return { hi: `अनामी लोक दिव्य दृश्य${numHi}`, pb: `ਅਨਾਮੀ ਲੋਕ ਦਿਵਯ ਦ੍ਰਿਸ਼${numPb}`, en: `Anami Lok Scene${numSuffixEn}` };
  }
  if (lower.includes('satyalok')) {
    return { hi: `सत्यलोक दिव्य धाम${numHi}`, pb: `ਸਤਿਲੋਕ ਦਿਵਯ ਧਾਮ${numPb}`, en: `Satyalok Darshan${numSuffixEn}` };
  }
  if (lower.includes('satyanaam')) {
    return { hi: `सत्यनाम दिव्य लोक${numHi}`, pb: `ਸਤਯਨਾਮ ਦਿਵਯ ਲੋਕ${numPb}`, en: `Satyanaam Light${numSuffixEn}` };
  }

  const cleanFallback = base.replace(/[_-]+/g, ' ').trim();
  return {
    hi: cleanFallback,
    pb: cleanFallback,
    en: cleanFallback,
  };
}

export function getDiscoveredFolderWallpapers(): FolderWallpaperItem[] {
  const items: FolderWallpaperItem[] = [];
  try {
    [...(publicImagePaths || [])]
      .sort(collator.compare)
      .forEach((fullPath) => {
        if (!fullPath || fullPath.includes('charo_yug_sahebji.webp')) return;

        const matchedCat = EIGHT_SACRED_CATEGORIES.find((cat) =>
          fullPath.includes(`/public/images/${cat.folder}/`)
        );
        if (!matchedCat) return;

        const fileName = fullPath.split('/').pop() || '';
        const localizedTitles = buildLocalizedTitles(fileName, matchedCat.id);
        const protectSwaroop =
          matchedCat.id === 'satguru' ||
          matchedCat.id === 'anami_brahmand' ||
          matchedCat.id === 'lok';

        items.push({
          id: `${matchedCat.id}_${fileName}`,
          category: matchedCat.id,
          title: localizedTitles.hi,
          localizedTitles,
          imgSrc: fullPath.replace(/^\/public/, ''),
          protectSwaroop,
          hasBakedMantra: protectSwaroop || BAKED_MANTRA_RE.test(fileName),
        });
      });
  } catch {
    return [];
  }

  return items;
}
