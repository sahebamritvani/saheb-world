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
      hi: 'सतगुरु कबीर साहेब — पावन ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb — Sacred Meditation Swaroop',
    },
    subtitle: {
      hi: 'सत्यनाम सारशब्द के प्रकाश और अंतर्मुखी सुरति-ध्यान की साधना को समर्पित सतगुरु कबीर साहेब जी का दिव्य ध्यान स्वरूप दर्शन।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰਸ਼ਬਦ ਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅੰਤਰਮੁਖੀ ਸੁਰਤਿ-ਧਿਆਨ ਦੀ ਸਾਧਨਾ ਨੂੰ ਸਮਰਪਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਧਿਆਨ ਸਰੂਪ ਦਰਸ਼ਨ।',
      en: 'A luminous meditation darshan of Satguru Kabir Saheb dedicated to inner Surat-Shabd awareness and the radiant truth of Satyanaam.',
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
    tags: ['wallpaper', 'teerth', 'misc', 'miscellaneous', 'siddhant'],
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
  {
    id: 'sahebji-26',
    order: 8,
    imageUrl: '/images/Sahebji_26.webp',
    tags: ['darshan', 'wallpaper', 'teerth', 'sacred'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दिव्य स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਿਵਯ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Swaroop Darshan',
    },
    subtitle: {
      hi: 'सत्यनाम सार उपदेश दाता सतगुरु कबीर साहेब जी का पावन दिव्य स्वरूप दर्शन।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰ ਉਪਦੇਸ਼ ਦਾਤਾ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਪਾਵਨ ਦਿਵਯ ਸਰੂਪ ਦਰਸ਼ਨ।',
      en: 'A divine sacred wallpaper of Satguru Kabir Saheb, bestower of the eternal truth of Satyanaam.',
    },
  },
  {
    id: 'mansarovar-white-swan',
    order: 9,
    imageUrl: '/images/Mansarovar_White_Swan.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'nature'],
    title: {
      hi: 'मानसरोवर एवं श्वेत हंस — सुरति तत्व चित्रण',
      pb: 'ਮਾਨਸਰੋਵਰ ਤੇ ਚਿੱਟਾ ਹੰਸ — ਸੁਰਤਿ ਤੱਤ ਚਿੱਤਰਣ',
      en: 'Mansarovar & White Swan — Sacred Spiritual Theme',
    },
    subtitle: {
      hi: 'निर्मल सुरति रूपी हंस और सत्यनाम के मानसरोवर में मुक्ता फल चुगने का पावन आध्यात्मिक प्रतीक।',
      pb: 'ਨਿਰਮਲ ਸੁਰਤਿ ਰੂਪੀ ਹੰਸ ਅਤੇ ਸਤਯਨਾਮ ਦੇ ਮਾਨਸਰੋਵਰ ਵਿੱਚ ਮੋਤੀ ਚੁਗਣ ਦਾ ਪਾਵਨ ਅਧਿਆਤਮਕ ਪ੍ਰਤੀਕ।',
      en: 'The spiritual allegory of the pure soul as a white swan diving in the sacred lake of Mansarovar and partaking of pearls of truth.',
    },
  },
  {
    id: 'beautiful-nature-scene',
    order: 10,
    imageUrl: '/images/Beautiful_scene.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'nature'],
    title: {
      hi: 'कुदरत का पावन सौंदर्य — शांत प्रकृति दृश्य',
      pb: 'ਕੁਦਰਤ ਦਾ ਪਾਵਨ ਸੁਹੱਪਣ — ਸ਼ਾਂਤ ਕੁਦਰਤ ਦ੍ਰਿਸ਼',
      en: 'Sacred Nature & Serene Landscape',
    },
    subtitle: {
      hi: 'साहिब की अनुपम कुदरत का दिव्य शांत दृश्य, जो अंतर्मन में शांति और सहज ध्यान जगाता है।',
      pb: 'ਸਾਹਿਬ ਦੀ ਬੇਮਿਸਾਲ ਕੁਦਰਤ ਦਾ ਦਿਵਯ ਸ਼ਾਂਤ ਦ੍ਰਿਸ਼, ਜੋ ਅੰਤਰਮਨ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਸਹਿਜ ਧਿਆਨ ਜਗਾਉਂਦਾ ਹੈ।',
      en: 'A serene spiritual landscape celebrating the timeless harmony and quietude of nature.',
    },
  },
  {
    id: 'beautiful-nature-scene-01',
    order: 11,
    imageUrl: '/images/Beautiful_nature_scene_01.webp',
    tags: ['wallpaper', 'teerth', 'misc', 'miscellaneous', 'nature'],
    title: {
      hi: 'पावन प्राकृतिक छटा — विविध वॉलपेपर',
      pb: 'ਪਾਵਨ ਕੁਦਰਤੀ ਛਟਾ — ਵਿਵਿਧ ਵਾਲਪੇਪਰ',
      en: 'Pawan Prakriti — Miscellaneous Wallpaper',
    },
    subtitle: {
      hi: 'सत्यनाम ध्यान, मोबाइल होम स्क्रीन और शांत वातावरण हेतु पावन प्राकृतिक छटा।',
      pb: 'ਸਤਯਨਾਮ ਧਿਆਨ, ਮੋਬਾਈਲ ਹੋਮ ਸਕ੍ਰੀਨ ਤੇ ਸ਼ਾਂਤ ਵਾਤਾਵਰਣ ਲਈ ਪਾਵਨ ਕੁਦਰਤੀ ਛਟਾ।',
      en: 'A contemplative natural wallpaper for peaceful daily remembrance and meditation.',
    },
  },
  {
    id: 'nishan-saheb-01',
    order: 12,
    imageUrl: '/images/Nishan_Saheb_01.webp',
    tags: ['wallpaper', 'teerth', 'misc', 'miscellaneous', 'nishan-saheb'],
    title: {
      hi: 'पावन निशान साहेब — सत्यनाम ध्वज',
      pb: 'ਪਾਵਨ ਨਿਸ਼ਾਨ ਸਾਹੇਬ — ਸਤਯਨਾਮ ਧਵਜ',
      en: 'Sacred Nishan Saheb — Divine Flag',
    },
    subtitle: {
      hi: 'सत्य, अहिंसा, दया और सत्यनाम की अखंड विजय का पावन प्रतीक निशान साहेब।',
      pb: 'ਸੱਚ, ਅਹਿੰਸਾ, ਦਇਆ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਜਿੱਤ ਦਾ ਪਾਵਨ ਪ੍ਰਤੀਕ ਨਿਸ਼ਾਨ ਸਾਹੇਬ।',
      en: 'The sacred Nishan Saheb flag symbolizing the triumph of truth, compassion, and eternal Satyanaam.',
    },
  },
  {
    id: 'sunrise-01',
    order: 13,
    imageUrl: '/images/Sunrise_01.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'sunrise'],
    title: {
      hi: 'अरुणोदय प्रभात — प्रथम स्वर्ण किरण',
      pb: 'ਅਰੁਣੋਦਯ ਪ੍ਰਭਾਤ — ਪਹਿਲੀ ਸੁਨਹਿਰੀ ਕਿਰਨ',
      en: 'Sunrise Dawn — First Golden Rays',
    },
    subtitle: {
      hi: 'नितनेम प्रभात बेला और सत्यनाम स्मरण हेतु सूर्योदय की पावन स्वर्ण रश्मियाँ।',
      pb: 'ਨਿਤਨੇਮ ਪ੍ਰਭਾਤ ਵੇਲਾ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਲਈ ਸੂਰਜ ਚੜ੍ਹਨ ਦੀਆਂ ਪਾਵਨ ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ।',
      en: 'Radiant morning sunrise glow inspiring early Nitnem meditation and Satyanaam remembrance.',
    },
  },
  {
    id: 'sunrise-02',
    order: 14,
    imageUrl: '/images/Sunrise_02.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'sunrise'],
    title: {
      hi: 'दिव्य सूर्योदय — अमरलोक प्रकाश',
      pb: 'ਦਿਵਯ ਸੂਰਜ ਚੜ੍ਹਨਾ — ਅਮਰਲੋਕ ਪ੍ਰਕਾਸ਼',
      en: 'Divine Sunrise — Light of Amarlok',
    },
    subtitle: {
      hi: 'अंधकार को चीरकर उगते हुए सूर्य का पावन दिव्य दृश्य।',
      pb: 'ਹਨੇਰੇ ਨੂੰ ਚੀਰ ਕੇ ਉੱਗਦੇ ਹੋਏ ਸੂਰਜ ਦਾ ਪਾਵਨ ਦਿਵਯ ਦ੍ਰਿਸ਼।',
      en: 'A sublime sunrise landscape dispelling darkness with divine morning radiance.',
    },
  },
  {
    id: 'sunrise-03',
    order: 15,
    imageUrl: '/images/Sunrise_03.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'sunrise'],
    title: {
      hi: 'स्वर्ण प्रभात — शांत चेतना',
      pb: 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ — ਸ਼ਾਂਤ ਚੇਤਨਾ',
      en: 'Golden Morning — Peaceful Consciousness',
    },
    subtitle: {
      hi: 'प्रातःकालीन ध्यान एवं शांत चेतना को जगाने वाला पावन प्रभात दृश्य।',
      pb: 'ਸਵੇਰ ਦੇ ਧਿਆਨ ਅਤੇ ਸ਼ਾਂਤ ਚੇਤਨਾ ਨੂੰ ਜਗਾਉਣ ਵਾਲਾ ਪਾਵਨ ਪ੍ਰਭਾਤ ਦ੍ਰਿਸ਼।',
      en: 'A luminous dawn landscape inspiring quiet meditation and inner stillness.',
    },
  },
  {
    id: 'vat-variksh-01',
    order: 16,
    imageUrl: '/images/Vat_variksh_01.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'vat-variksh'],
    title: {
      hi: 'पावन वटवृक्ष — विशालता एवं स्थिरता',
      pb: 'ਪਾਵਨ ਵਟਵ੍ਰਿਕਸ਼ — ਵਿਸ਼ਾਲਤਾ ਤੇ ਸਥਿਰਤਾ',
      en: 'Sacred Banyan Tree — Strength & Stillness',
    },
    subtitle: {
      hi: 'संतों की शरणस्थली एवं सत्यनाम साधना का साक्षी पावन वटवृक्ष।',
      pb: 'ਸੰਤਾਂ ਦੀ ਸ਼ਰਨਸਥਲੀ ਅਤੇ ਸਤਯਨਾਮ ਸਾਧਨਾ ਦਾ ਸਾਖੀ ਪਾਵਨ ਵਟਵ੍ਰਿਕਸ਼।',
      en: 'The sacred banyan tree symbolizing enduring spiritual shelter and meditative depth.',
    },
  },
  {
    id: 'sacred-river-twilight',
    order: 17,
    imageUrl: '/images/sacred_river_twilight_wallpaper.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'river'],
    title: {
      hi: 'पावन सरिता संध्या — शांत जलधारा',
      pb: 'ਪਾਵਨ ਨਦੀ ਸੰਧਿਆ — ਸ਼ਾਂਤ ਜਲਧਾਰਾ',
      en: 'Sacred River Twilight — Serene Waters',
    },
    subtitle: {
      hi: 'संध्या बेला में बहती शांत पावन नदी और सत्यनाम की अनंत धारा का प्रतीक।',
      pb: 'ਸੰਧਿਆ ਵੇਲਾ ਵਿੱਚ ਵਹਿੰਦੀ ਸ਼ਾਂਤ ਪਾਵਨ ਨਦੀ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਅਨੰਤ ਧਾਰਾ ਦਾ ਪ੍ਰਤੀਕ।',
      en: 'A serene twilight river reflecting the peaceful flow of consciousness and divine grace.',
    },
  },
  {
    id: 'waterfall-02',
    order: 18,
    imageUrl: '/images/Waterfall_02.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'waterfall'],
    title: {
      hi: 'पावन झरना — अमृतधारा प्रवाह',
      pb: 'ਪਾਵਨ ਝਰਨਾ — ਅੰਮ੍ਰਿਤਧਾਰਾ ਪ੍ਰਵਾਹ',
      en: 'Sacred Waterfall — Flow of Nectar',
    },
    subtitle: {
      hi: 'प्रकृति की गोद में कलकल बहता पावन झरना, जो अमृतधारा का स्मरण कराता है।',
      pb: 'ਕੁਦਰਤ ਦੀ ਗੋਦ ਵਿੱਚ ਕਲਕਲ ਵਹਿੰਦਾ ਪਾਵਨ ਝਰਨਾ, ਜੋ ਅੰਮ੍ਰਿਤਧਾਰਾ ਦੀ ਯਾਦ ਦਿਵਾਉਂਦਾ ਹੈ।',
      en: 'A pristine cascading waterfall embodying the pure, unceasing stream of divine grace.',
    },
  },
  {
    id: 'waterfall-04',
    order: 19,
    imageUrl: '/images/Waterfall_04.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'waterfall'],
    title: {
      hi: 'स्वर्णिम झरना — दिव्य प्रपात दृश्य',
      pb: 'ਸੁਨਹਿਰੀ ਝਰਨਾ — ਦਿਵਯ ਪ੍ਰਪਾਤ ਦ੍ਰਿਸ਼',
      en: 'Golden Waterfall — Majestic Cascade',
    },
    subtitle: {
      hi: 'अमरलोक के आनंद प्रवाह की झांकी देता हुआ पावन झरना वॉलपेपर।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਆਨੰਦ ਪ੍ਰਵਾਹ ਦੀ ਝਾਕੀ ਦਿੰਦਾ ਹੋਵਾ ਪਾਵਨ ਝਰਨਾ ਵਾਲਪੇਪਰ।',
      en: 'A majestic waterfall cascading through golden light, inspiring joyous devotion.',
    },
  },
  {
    id: 'mountain-01',
    order: 20,
    imageUrl: '/images/Mountain_01.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'mountain'],
    title: {
      hi: 'हिमाच्छादित पर्वत — अडिग साधना शिखर',
      pb: 'ਹਿਮਾਚਾਦਿਤ ਪਰਬਤ — ਅਡिग ਸਾਧਨਾ ਸਿਖਰ',
      en: 'Snow-Capped Mountain — Peak of Devotion',
    },
    subtitle: {
      hi: 'सत्यनाम साधना में अडिग हिमालयी शिखरों जैसा उच्च और स्थिर मनोबल।',
      pb: 'ਸਤਯਨਾਮ ਸਾਧਨਾ ਵਿੱਚ ਅਡिग ਹਿਮਾਲੀਅਨ ਸਿਖਰਾਂ ਵਰਗਾ ਉੱਚਾ ਅਤੇ ਸਥਿਰ ਮਨੋਬਲ।',
      en: 'Majestic snow-capped mountain peaks symbolizing unwavering spiritual resolve.',
    },
  },
  {
    id: 'rose-and-white-flowers-garden-02',
    order: 21,
    imageUrl: '/images/Rose_and_white_flowers_garden_02.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'flower-garden'],
    title: {
      hi: 'गुलाब व श्वेत पुष्प कुंज — पावन उपवन',
      pb: 'ਗੁਲਾਬ ਤੇ ਚਿੱਟੇ ਫੁੱਲ ਕੁੰਜ — ਪਾਵਨ ਬਾਗ਼',
      en: 'Rose & White Flower Sacred Garden 2',
    },
    subtitle: {
      hi: 'अमरलोक के पावन बगीचे की झांकी देते हुए दिव्य पुष्प और गुलाब।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਪਾਵਨ ਬਾਗ਼ ਦੀ ਝਾਕੀ ਦਿੰਦੇ ਹੋਏ ਦਿਵਯ ਫੁੱਲ ਅਤੇ ਗੁਲਾਬ।',
      en: 'A heavenly sanctuary garden of blooming roses and white flowers.',
    },
  },
  {
    id: 'rose-flower-garden-01',
    order: 22,
    imageUrl: '/images/Rose_flower_garden_01.webp',
    tags: ['wallpaper', 'teerth', 'style-theme', 'styles-themes', 'flower-garden'],
    title: {
      hi: 'दिव्य गुलाब उपवन — सुगंधित भक्ति',
      pb: 'ਦਿਵਯ ਗੁਲਾਬ ਬਾਗ਼ — ਸੁਗੰਧਿਤ ਭਗਤੀ',
      en: 'Divine Rose Garden — Fragrant Devotion',
    },
    subtitle: {
      hi: 'भक्ति की सुगंध बिखेरते पावन गुलाब फूलों का रमणीय उपवन दृश्य।',
      pb: 'ਭਗਤੀ ਦੀ ਸੁਗੰਧ ਬਿਖੇਰਦੇ ਪਾਵਨ ਗੁਲਾਬ ਫੁੱਲਾਂ ਦਾ ਰਮਣੀਕ ਬਾਗ਼ ਦ੍ਰਿਸ਼।',
      en: 'A lush blooming rose garden radiating the sweet fragrance of pure devotion.',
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
    /ulta[_-]?variksh|inverted[_-]?tree|siddhant|diagram|nishan|dhwaj|flag|style|theme|misc|miscellaneous|nature|abstract|background|maghar|smadhi|samadhi|temple|mandir|ashram|flower|rose|lotus|petal|candle|diya|sky|ocean|mountain|forest|gradient|texture/;
  if (
    excludedPattern.test(id) ||
    excludedPattern.test(url) ||
    tags.some((t) =>
      [
        'siddhant',
        'diagram',
        'nishan-saheb',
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

export type WallpaperCategoryKey = 'all' | 'sacred' | 'styles_themes' | 'miscellaneous';

/**
 * Categorizes wallpaper items into:
 * 1. 'sacred': Sacred Satguru Kabir Saheb Ji Darshan Wallpapers
 * 2. 'styles_themes': Style & Themes (Mansarovar, Nature, Spiritual themes)
 * 3. 'miscellaneous': Miscellaneous Wallpapers (Ulta Variksh diagram, Scenic nature, Nishan Saheb)
 */
export function getWallpaperCategory(item: {
  id?: string;
  imageUrl?: string;
  tags?: string[];
}): 'sacred' | 'styles_themes' | 'miscellaneous' {
  const id = (item.id || '').toLowerCase();
  const url = (item.imageUrl || '').toLowerCase();
  const tags = (item.tags || []).map((t) => t.toLowerCase());

  if (
    tags.includes('style-theme') ||
    tags.includes('styles-themes') ||
    tags.includes('style') ||
    tags.includes('theme') ||
    id.includes('mansarovar') ||
    url.includes('mansarovar') ||
    id === 'beautiful-nature-scene' ||
    url.includes('beautiful_scene')
  ) {
    return 'styles_themes';
  }

  if (
    tags.includes('misc') ||
    tags.includes('miscellaneous') ||
    tags.includes('siddhant') ||
    tags.includes('nishan-saheb') ||
    id.includes('ulta-variksh') ||
    url.includes('ulta_variksh') ||
    id.includes('nishan') ||
    url.includes('nishan') ||
    id.includes('beautiful-nature-scene-01') ||
    url.includes('beautiful_nature_scene_01')
  ) {
    return 'miscellaneous';
  }

  return 'sacred';
}


